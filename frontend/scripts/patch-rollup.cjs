const fs = require('fs');
const path = require('path');

const nativeFile = path.join(__dirname, '..', 'node_modules', 'rollup', 'dist', 'native.js');

if (!fs.existsSync(nativeFile)) {
  return;
}

const source = fs.readFileSync(nativeFile, 'utf8');
const patched = source.replace(
  /const nativeModule = requireWithFriendlyError\([\s\S]*?\n\);/,
  "const nativeModule = require('@rollup/wasm-node/dist/native.js');"
);

if (patched !== source) {
  fs.writeFileSync(nativeFile, patched);
}
