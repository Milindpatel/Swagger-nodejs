const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const OpenApiValidator = require('express-openapi-validator');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const { createStore } = require('./store');

const SPEC_PATH = path.join(__dirname, '..', 'api', 'openapi.yaml');

const notFound = (res) => res.status(404).json({ message: 'Movie not found' });

function createApp({ store = createStore(), validateResponses = true } = {}) {
  const spec = YAML.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  // The raw spec (same /swagger path as before) and interactive docs.
  app.get('/swagger', (req, res) => res.json(spec));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

  // Everything below is checked against api/openapi.yaml.
  app.use(
    OpenApiValidator.middleware({
      apiSpec: spec,
      validateRequests: true,
      validateResponses,
      ignorePaths: /^\/(docs|swagger)/,
    }),
  );

  app.get('/hello', (req, res) => res.json(`Hello, ${req.query.name || 'stranger'}!`));

  app.get('/movie', (req, res) => res.json({ movies: store.all() }));

  app.post('/movie', (req, res) => {
    const movie = store.add(req.body);
    res.status(201).json({ success: 1, description: 'Movie added to the list!', movie });
  });

  app.get('/movie/:id', (req, res) => {
    const movie = store.get(req.params.id);
    return movie ? res.json(movie) : notFound(res);
  });

  app.put('/movie/:id', (req, res) =>
    store.update(req.params.id, req.body) ? res.json({ success: 1, description: 'Movie updated!' }) : notFound(res),
  );

  app.delete('/movie/:id', (req, res) =>
    store.remove(req.params.id) ? res.json({ success: 1, description: 'Movie deleted!' }) : notFound(res),
  );

  // Validation errors (400/404/405/415) and anything unexpected, as { message }.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status >= 500 ? 'Server error' : err.message, errors: err.errors });
  });

  return app;
}

module.exports = { createApp };
