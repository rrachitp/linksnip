function createLinkController(service) {
  const baseUrl = (req) => `${req.protocol}://${req.get('host')}`;

  return {
    shorten(req, res) {
      const link = service.createLink(req.body);
      res.status(201).json({ ...link, shortUrl: `${baseUrl(req)}/${link.code}` });
    },

    redirect(req, res) {
      res.redirect(302, service.resolve(req.params.code));
    },

    stats(req, res) {
      const link = service.getStats(req.params.code);
      res.json({ ...link, shortUrl: `${baseUrl(req)}/${link.code}` });
    },

    list(req, res) {
      const links = service.listLinks(Number(req.query.limit) || 10);
      res.json(links.map((link) => ({ ...link, shortUrl: `${baseUrl(req)}/${link.code}` })));
    },

    remove(req, res) {
      service.deleteLink(req.params.code);
      res.status(204).end();
    },
  };
}

module.exports = createLinkController;
