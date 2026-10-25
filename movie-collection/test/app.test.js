import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

let app;
beforeEach(() => {
  app = createApp();
});

const add = (movie = { title: 'Lagaan', year: 2001 }) => request(app).post('/movie').send(movie);

describe('hello', () => {
  it('greets a stranger by default', async () => {
    const res = await request(app).get('/hello');
    expect(res.body).toBe('Hello, stranger!');
  });

  it('greets by name', async () => {
    const res = await request(app).get('/hello').query({ name: 'Scott' });
    expect(res.body).toBe('Hello, Scott!');
  });
});

describe('movies', () => {
  it('starts empty', async () => {
    expect((await request(app).get('/movie')).body).toEqual({ movies: [] });
  });

  it('adds, reads, updates and deletes a movie', async () => {
    const created = await add();
    expect(created.status).toBe(201);
    const { id } = created.body.movie;
    expect(id).toMatch(/^[0-9a-f]{40}$/);

    expect((await request(app).get(`/movie/${id}`)).body).toEqual({ id, title: 'Lagaan', year: 2001 });
    expect((await request(app).get('/movie')).body.movies).toHaveLength(1);

    const updated = await request(app).put(`/movie/${id}`).send({ title: 'Lagaan: Once Upon a Time in India', year: 2001 });
    expect(updated.body).toEqual({ success: 1, description: 'Movie updated!' });
    expect((await request(app).get(`/movie/${id}`)).body.title).toBe('Lagaan: Once Upon a Time in India');

    expect((await request(app).delete(`/movie/${id}`)).body.description).toBe('Movie deleted!');
    expect((await request(app).get(`/movie/${id}`)).status).toBe(404);
  });

  it('returns 404 for unknown ids', async () => {
    const id = 'a'.repeat(40);
    expect((await request(app).get(`/movie/${id}`)).status).toBe(404);
    expect((await request(app).put(`/movie/${id}`).send({ title: 'X', year: 2000 })).status).toBe(404);
    expect((await request(app).delete(`/movie/${id}`)).status).toBe(404);
  });

  it('rejects bodies that do not match the spec', async () => {
    for (const body of [{}, { title: 'X' }, { title: '', year: 2000 }, { title: 'X', year: 'soon' }, { title: 'X', year: 2000, admin: true }]) {
      const res = await add(body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.message).toBeTruthy();
    }
    expect((await request(app).get('/movie')).body.movies).toHaveLength(0);
  });

  it('rejects malformed ids and unknown routes', async () => {
    expect((await request(app).get('/movie/not-an-id')).status).toBe(400);
    expect((await request(app).get('/nope')).status).toBe(404);
    expect((await request(app).patch('/movie')).status).toBe(405);
  });
});

describe('docs', () => {
  it('serves the raw spec and Swagger UI', async () => {
    const spec = await request(app).get('/swagger');
    expect(spec.body.openapi).toBe('3.1.0');
    const ui = await request(app).get('/docs/');
    expect(ui.status).toBe(200);
    expect(ui.text).toContain('swagger-ui');
  });
});
