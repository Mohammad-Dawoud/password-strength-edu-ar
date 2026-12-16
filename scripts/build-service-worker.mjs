import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('../out/', import.meta.url));
const worker = await readFile(new URL('service-worker.js', import.meta.url), 'utf8');
const paths = (await readdir(output, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name).slice(output.length).replaceAll('\\', '/'))
  .filter(path => path !== 'service-worker.js' && !['.map', '.ts', '.tsx'].includes(extname(path)))
  .sort();

for (const required of ['index.html', '404.html', 'manifest.webmanifest', 'icons/lab-180.png',
  'icons/lab-192.png', 'icons/lab-512.png', 'fonts/cairo/cairo-arabic.woff2', 'exhibit-mobile-qr.svg']) {
  if (!paths.includes(required)) throw new Error(`Offline export is missing ${required}`);
}
if (!paths.some(path => /\/turbopack-worker-.*\.js$/.test(path))) {
  throw new Error('Offline export is missing the password estimate worker');
}

const entries = [];
for (const path of paths) {
  const contents = await readFile(join(output, path));
  const url = '/' + path.split('/').map(encodeURIComponent).join('/');
  entries.push([url, createHash('sha256').update(contents).digest('hex')]);
}
const manifest = JSON.stringify(entries);
const build = createHash('sha256').update(worker).update(manifest).digest('hex').slice(0, 20);
await writeFile(join(output, 'service-worker.js'),
  `const BUILD = ${JSON.stringify(build)};\nconst PRECACHE = ${manifest};\n${worker}`);
console.log(`Offline build ${build}: ${entries.length} files`);
