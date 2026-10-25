# Movie Collection API

A small REST API for a list of movies, described by an OpenAPI 3.1 document (`api/openapi.yaml`). Every request **and** response is checked against that document by [express-openapi-validator](https://github.com/cdimascio/express-openapi-validator), so the spec and the code can't drift apart.

Movies are kept in memory and are lost when the server restarts.

## Running

```sh
npm install
npm start    # http://localhost:10010 (set PORT to change it)
```

- Interactive docs (Swagger UI): http://localhost:10010/docs
- Raw spec as JSON: http://localhost:10010/swagger

## Endpoints

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| GET | `/hello?name=Scott` | | `"Hello, Scott!"` |
| GET | `/movie` | | `{ movies: [...] }` |
| POST | `/movie` | `{ title, year }` | `201 { success, description, movie }` |
| GET | `/movie/{id}` | | the movie, or `404` |
| PUT | `/movie/{id}` | `{ title, year }` | `{ success, description }`, or `404` |
| DELETE | `/movie/{id}` | | `{ success, description }`, or `404` |

Invalid input gets a `400` with `{ message, errors }`.

```sh
curl -X POST localhost:10010/movie -H 'Content-Type: application/json' -d '{"title":"Lagaan","year":2001}'
```

## Tests

```sh
npm test
```
