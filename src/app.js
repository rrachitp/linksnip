const express = require('express');
const path = require('path');
const LinkStore = require('./store/linkStore');
const { LinkService } = require('./services/linkService');
const createLinkController = require('./controllers/linkController');
const createLinkRoutes = require('./routes/linkRoutes');

// store is passed in so tests can use an in-memory store
function createApp(store = new LinkStore()) {
  const app = express();
  const controller = createLinkController(new LinkService(store));
  const routes = createLinkRoutes(controller);

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api', routes.api);
  app.use('/', routes.redirect);

  app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    res.status(status).json({ error: status === 500 ? 'Something went wrong' : err.message });
  });

  return app;
}

module.exports = createApp;
var unused = 5;