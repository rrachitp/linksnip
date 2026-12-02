const fs = require('fs');
const path = require('path');

// Keeps links in memory; if a file path is given, also saves them to a JSON file
class LinkStore {
  constructor(filePath = null) {
    this.filePath = filePath;
    this.links = new Map();
    this.load();
  }

  load() {
    if (!this.filePath || !fs.existsSync(this.filePath)) return;
    const data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    data.forEach((link) => this.links.set(link.code, link));
  }

  save() {
    if (!this.filePath) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.getAll(), null, 2));
  }

  get(code) {
    return this.links.get(code) || null;
  }

  has(code) {
    return this.links.has(code);
  }

  set(link) {
    this.links.set(link.code, link);
    this.save();
    return link;
  }

  delete(code) {
    const removed = this.links.delete(code);
    if (removed) this.save();
    return removed;
  }

  findByUrl(originalUrl) {
    for (const link of this.links.values()) {
      if (link.originalUrl === originalUrl && !link.isCustom) return link;
    }
    return null;
  }

  getAll() {
    return [...this.links.values()];
  }
}

module.exports = LinkStore;
