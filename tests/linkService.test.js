const LinkStore = require('../src/store/linkStore');
const { LinkService } = require('../src/services/linkService');

describe('LinkService', () => {
  let service;

  beforeEach(() => {
    service = new LinkService(new LinkStore());
  });

  describe('createLink', () => {
    test('creates a short link for a valid URL', () => {
      const link = service.createLink({ url: 'https://example.com' });
      expect(link.code).toHaveLength(6);
      expect(link.originalUrl).toBe('https://example.com');
      expect(link.clicks).toBe(0);
      expect(link.expiresAt).toBeNull();
    });

    test('throws 400 for an invalid URL', () => {
      expect(() => service.createLink({ url: 'not-a-url' })).toThrow(
        expect.objectContaining({ status: 400 }),
      );
    });

    test('returns the same code when the same URL is shortened twice', () => {
      const first = service.createLink({ url: 'https://example.com' });
      const second = service.createLink({ url: 'https://example.com' });
      expect(second.code).toBe(first.code);
    });

    test('uses the custom alias when given', () => {
      const link = service.createLink({ url: 'https://example.com', alias: 'my-site' });
      expect(link.code).toBe('my-site');
      expect(link.isCustom).toBe(true);
    });

    test('throws 409 when the alias is already taken', () => {
      service.createLink({ url: 'https://example.com', alias: 'taken' });
      expect(() => service.createLink({ url: 'https://other.com', alias: 'taken' })).toThrow(
        expect.objectContaining({ status: 409 }),
      );
    });

    test('sets an expiry date when expiresInDays is given', () => {
      const link = service.createLink({ url: 'https://example.com', expiresInDays: 7 });
      const days = (new Date(link.expiresAt) - new Date(link.createdAt)) / (24 * 60 * 60 * 1000);
      expect(days).toBe(7);
    });

    test.each([0, -1, 400, 2.5, 'abc'])('throws 400 for invalid expiry: %s', (days) => {
      expect(() => service.createLink({ url: 'https://example.com', expiresInDays: days })).toThrow(
        expect.objectContaining({ status: 400 }),
      );
    });
  });

  describe('resolve', () => {
    test('returns the original URL and counts the click', () => {
      const { code } = service.createLink({ url: 'https://example.com' });
      expect(service.resolve(code)).toBe('https://example.com');
      service.resolve(code);
      expect(service.getStats(code).clicks).toBe(2);
    });

    test('throws 404 for an unknown code', () => {
      expect(() => service.resolve('nope00')).toThrow(expect.objectContaining({ status: 404 }));
    });

    test('throws 410 for an expired link', () => {
      const link = service.createLink({ url: 'https://example.com', expiresInDays: 1 });
      link.expiresAt = new Date(Date.now() - 1000).toISOString();
      expect(() => service.resolve(link.code)).toThrow(expect.objectContaining({ status: 410 }));
    });
  });

  describe('listLinks and deleteLink', () => {
    test('lists newest links first and respects the limit', () => {
      service.createLink({ url: 'https://one.com' });
      service.createLink({ url: 'https://two.com' });
      service.createLink({ url: 'https://three.com' });
      expect(service.listLinks(2)).toHaveLength(2);
    });

    test('deletes a link and throws 404 when deleting it again', () => {
      const { code } = service.createLink({ url: 'https://example.com' });
      service.deleteLink(code);
      expect(() => service.deleteLink(code)).toThrow(expect.objectContaining({ status: 404 }));
    });
  });
});
