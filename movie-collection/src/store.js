const crypto = require('node:crypto');

/** In-memory movie store. Data is lost on restart. */
function createStore() {
  const movies = new Map();

  return {
    all: () => [...movies.values()],
    get: (id) => movies.get(id),
    add({ title, year }) {
      const movie = { id: crypto.randomBytes(20).toString('hex'), title, year };
      movies.set(movie.id, movie);
      return movie;
    },
    update(id, { title, year }) {
      if (!movies.has(id)) return null;
      const movie = { id, title, year };
      movies.set(id, movie);
      return movie;
    },
    remove: (id) => movies.delete(id),
  };
}

module.exports = { createStore };
