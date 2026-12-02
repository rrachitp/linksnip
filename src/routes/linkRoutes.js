const express = require('express');

function createLinkRoutes(controller) {
  const api = express.Router();
  api.post('/shorten', controller.shorten);
  api.get('/links', controller.list);
  api.get('/links/:code', controller.stats);
  api.delete('/links/:code', controller.remove);

  const redirect = express.Router();
  redirect.get('/:code', controller.redirect);

  return { api, redirect };
}

module.exports = createLinkRoutes;
