const path = require('path');
const createApp = require('./app');
const LinkStore = require('./store/linkStore');

const PORT = process.env.PORT || 3000;
const store = new LinkStore(path.join(__dirname, '..', 'data', 'links.json'));

createApp(store).listen(PORT, () => {
  console.log(`LinkSnip is running at http://localhost:${PORT}`);
});
