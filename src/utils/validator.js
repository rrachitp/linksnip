const ALIAS_PATTERN = /^[a-zA-Z0-9_-]{3,20}$/;
const RESERVED_WORDS = ['api', 'admin', 'static', 'health'];

function isValidUrl(input) {
  if (typeof input !== 'string' || input.trim() === '') return false;

  try {
    const url = new URL(input.trim());
    // only web links are allowed, and the host must look like a real domain
    const isWebProtocol = url.protocol === 'http:' || url.protocol === 'https:';
    const hasValidHost = url.hostname.includes('.') || url.hostname === 'localhost';
    return isWebProtocol && hasValidHost;
  } catch {
    return false;
  }
}

function isValidAlias(alias) {
  if (typeof alias !== 'string') return false;
  return ALIAS_PATTERN.test(alias) && !RESERVED_WORDS.includes(alias.toLowerCase());
}

module.exports = { isValidUrl, isValidAlias, RESERVED_WORDS };
