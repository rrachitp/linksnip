// Checks that the app loads correctly, then copies the production files into dist/
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const filesToCopy = ['src', 'public', 'package.json', 'package-lock.json'];

const createApp = require(path.join(root, 'src', 'app'));
if (typeof createApp() !== 'function') {
  console.error('Build failed: app could not be created');
  process.exit(1);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);

filesToCopy.forEach((item) => {
  fs.cpSync(path.join(root, item), path.join(dist, item), { recursive: true });
});

console.log(`Build successful: ${filesToCopy.length} items copied to dist/`);
