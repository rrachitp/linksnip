const { isValidUrl, isValidAlias } = require('../utils/validator');
const { generateCode } = require('../utils/codeGenerator');

const MAX_EXPIRY_DAYS = 365;
const MAX_ATTEMPTS = 5;

class AppError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

class LinkService {
  constructor(store) {
    this.store = store;
  }

  createLink({ url, alias, expiresInDays } = {}) {
    if (!isValidUrl(url)) {
      throw new AppError('Please enter a valid http or https URL', 400);
    }
    const originalUrl = url.trim();

    if (expiresInDays !== undefined && expiresInDays !== null && expiresInDays !== '') {
      const days = Number(expiresInDays);
      if (!Number.isInteger(days) || days < 1 || days > MAX_EXPIRY_DAYS) {
        throw new AppError(`Expiry must be between 1 and ${MAX_EXPIRY_DAYS} days`, 400);
      }
    }

    if (alias) {
      if (!isValidAlias(alias)) {
        throw new AppError('Alias must be 3-20 letters, numbers, - or _ and not a reserved word', 400);
      }
      if (this.store.has(alias)) {
        throw new AppError('This alias is already taken', 409);
      }
      return this.store.set(this.buildLink(alias, originalUrl, expiresInDays, true));
    }

    // same long URL gives back the same short code (if it has not expired)
    const existing = this.store.findByUrl(originalUrl);
    if (existing && !this.isExpired(existing) && !expiresInDays) {
      return existing;
    }

    return this.store.set(this.buildLink(this.uniqueCode(), originalUrl, expiresInDays, false));
  }

  buildLink(code, originalUrl, expiresInDays, isCustom) {
    const now = new Date();
    const expiresAt = expiresInDays
      ? new Date(now.getTime() + Number(expiresInDays) * 24 * 60 * 60 * 1000).toISOString()
      : null;

    return { code, originalUrl, isCustom, clicks: 0, createdAt: now.toISOString(), lastVisitedAt: null, expiresAt };
  }

  uniqueCode() {
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const code = generateCode();
      if (!this.store.has(code)) return code;
    }
    throw new AppError('Could not generate a unique code, please try again', 500);
  }

  isExpired(link) {
    return link.expiresAt !== null && new Date(link.expiresAt) <= new Date();
  }

  resolve(code) {
    const link = this.store.get(code);
    if (!link) throw new AppError('Short link not found', 404);
    if (this.isExpired(link)) throw new AppError('This short link has expired', 410);

    link.clicks += 1;
    link.lastVisitedAt = new Date().toISOString();
    this.store.set(link);
    return link.originalUrl;
  }

  getStats(code) {
    const link = this.store.get(code);
    if (!link) throw new AppError('Short link not found', 404);
    return { ...link, isExpired: this.isExpired(link) };
  }

  listLinks(limit = 10) {
    return this.store
      .getAll()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  deleteLink(code) {
    if (!this.store.delete(code)) throw new AppError('Short link not found', 404);
  }
}

module.exports = { LinkService, AppError };
