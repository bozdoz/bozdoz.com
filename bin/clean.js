const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const generatedFiles = [
  'public/js/main.js',
  'public/css/main.css',
  'src/server.min.js'
];

for (const relativePath of generatedFiles) {
  fs.rmSync(path.join(root, relativePath), { force: true });
}
