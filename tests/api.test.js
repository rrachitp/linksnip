const request = require('supertest');
const createApp = require('../src/app');
const LinkStore = require('../src/store/linkStore');

describe('LinkSnip API', () => {
  let app;

  beforeEach(() => {
    app = createApp(new LinkStore());
  });

  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/shorten creates a short link', async () => {
    const res = await request(app).post('/api/shorten').send({ url: 'https://example.com' });
    expect(res.status).toBe(201);
    expect(res.body.shortUrl).toMatch(/\/[a-zA-Z0-9]{6}$/);
  });

  test('POST /api/shorten returns 400 for an invalid URL', async () => {
    const res = await request(app).post('/api/shorten').send({ url: 'hello' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test('GET /:code redirects to the original URL', async () => {
    const created = await request(app).post('/api/shorten').send({ url: 'https://example.com/page' });
    const res = await request(app).get(`/${created.body.code}`);
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('https://example.com/page');
  });

  test('GET /:code returns 404 for an unknown code', async () => {
    const res = await request(app).get('/zzzzzz');
    expect(res.status).toBe(404);
  });

  test('GET /api/links/:code shows click stats', async () => {
    const created = await request(app).post('/api/shorten').send({ url: 'https://example.com', alias: 'demo' });
    await request(app).get('/demo');
    await request(app).get('/demo');

    const res = await request(app).get('/api/links/demo');
    expect(res.status).toBe(200);
    expect(res.body.clicks).toBe(2);
    expect(res.body.code).toBe(created.body.code);
  });

  test('GET /api/links lists created links', async () => {
    await request(app).post('/api/shorten').send({ url: 'https://one.com' });
    await request(app).post('/api/shorten').send({ url: 'https://two.com' });
    const res = await request(app).get('/api/links');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  test('DELETE /api/links/:code removes the link', async () => {
    await request(app).post('/api/shorten').send({ url: 'https://example.com', alias: 'gone' });
    const res = await request(app).delete('/api/links/gone');
    expect(res.status).toBe(204);
    expect((await request(app).get('/gone')).status).toBe(404);
  });

  test('GET / serves the web page', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('LinkSnip');
  });
});
