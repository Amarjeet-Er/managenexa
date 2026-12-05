import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'www');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('finalize-bundle: www/index.html not found.');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf8');
const match = html.match(/src="(main(?:-[A-Za-z0-9]+)?\.js)"/);

if (!match) {
  console.log('finalize-bundle: no main*.js entry tag found, skipping.');
  process.exit(0);
}

const currentEntry = match[1];
const targetEntry = 'main.bundle.js';

if (currentEntry !== targetEntry) {
  const fromJs = path.join(distDir, currentEntry);
  const toJs = path.join(distDir, targetEntry);
  if (fs.existsSync(fromJs)) {
    fs.renameSync(fromJs, toJs);
  }

  const fromMap = `${fromJs}.map`;
  const toMap = `${toJs}.map`;
  if (fs.existsSync(fromMap)) {
    fs.renameSync(fromMap, toMap);
  }

  html = html.replace(currentEntry, targetEntry);
  fs.writeFileSync(indexPath, html, 'utf8');
  console.log(`finalize-bundle: renamed ${currentEntry} -> ${targetEntry}`);
}
