const { createApp } = require('./src/app');

const port = Number(process.env.PORT) || 10010;

createApp().listen(port, () => {
  console.log(`Movie API on http://localhost:${port}`);
  console.log(`API docs:   http://localhost:${port}/docs`);
});
