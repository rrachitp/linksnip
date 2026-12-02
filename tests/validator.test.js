const { isValidUrl, isValidAlias } = require('../src/utils/validator');

describe('isValidUrl', () => {
  test.each([
    'https://www.google.com',
    'http://example.com/path?query=1',
    'https://sub.domain.co.in/a/b/c',
    'http://localhost:3000/test',
  ])('accepts valid URL: %s', (url) => {
    expect(isValidUrl(url)).toBe(true);
  });

  test.each([
    '',
    '   ',
    'hello',
    'www.google.com',
    'ftp://files.example.com',
    'javascript:alert(1)',
    'https://nodomain',
    null,
    123,
  ])('rejects invalid URL: %s', (url) => {
    expect(isValidUrl(url)).toBe(false);
  });
});

describe('isValidAlias', () => {
  test('accepts letters, numbers, dash and underscore', () => {
    expect(isValidAlias('my-project_01')).toBe(true);
  });

  test('rejects alias shorter than 3 or longer than 20 characters', () => {
    expect(isValidAlias('ab')).toBe(false);
    expect(isValidAlias('a'.repeat(21))).toBe(false);
  });

  test('rejects special characters and spaces', () => {
    expect(isValidAlias('my link')).toBe(false);
    expect(isValidAlias('hello@123')).toBe(false);
  });

  test('rejects reserved words in any case', () => {
    expect(isValidAlias('api')).toBe(false);
    expect(isValidAlias('ADMIN')).toBe(false);
  });
});
