const { generateCode, CHARSET, CODE_LENGTH } = require('../src/utils/codeGenerator');

describe('generateCode', () => {
  test('generates a code of the default length', () => {
    expect(generateCode()).toHaveLength(CODE_LENGTH);
  });

  test('generates a code of a custom length', () => {
    expect(generateCode(10)).toHaveLength(10);
  });

  test('uses only allowed characters', () => {
    const code = generateCode(100);
    [...code].forEach((char) => expect(CHARSET).toContain(char));
  });

  test('generates different codes on each call', () => {
    const codes = new Set(Array.from({ length: 1000 }, () => generateCode()));
    expect(codes.size).toBe(1000);
  });
});
