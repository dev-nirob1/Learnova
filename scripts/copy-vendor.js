// Copies browser files from node_modules into assets/vendor so the static site works on any host.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const files = {
  'preline/dist/preline.js': 'preline.js',
  'swiper/swiper-bundle.min.js': 'swiper-bundle.min.js',
  'swiper/swiper-bundle.min.css': 'swiper-bundle.min.css'
};
const outDir = path.join(root, 'assets', 'vendor');
fs.mkdirSync(outDir, { recursive: true });

for (const [from, to] of Object.entries(files)) {
  const source = path.join(root, 'node_modules', from);
  if (!fs.existsSync(source)) {
    console.error(`Missing ${from}. Run "npm install" first.`);
    process.exit(1);
  }
  fs.copyFileSync(source, path.join(outDir, to));
}
console.log('Copied Preline and Swiper to assets/vendor/');
