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

  html = html.split(currentEntry).join(targetEntry);
  fs.writeFileSync(indexPath, html, 'utf8');

  // Also rewrite any internal imports of currentEntry inside generated chunk-*.js files
  const entries = fs.readdirSync(distDir);
  let rewrittenChunks = 0;
  for (const file of entries) {
    if (!file.endsWith('.js')) continue;
    const filePath = path.join(distDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes(currentEntry)) {
      fs.writeFileSync(filePath, content.split(currentEntry).join(targetEntry), 'utf8');
      rewrittenChunks++;
    }
  }

  console.log(`finalize-bundle: renamed ${currentEntry} -> ${targetEntry} (updated ${rewrittenChunks} chunk refs)`);
}
