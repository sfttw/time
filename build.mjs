import { readFile, mkdir, writeFile } from 'node:fs/promises';
const page = await readFile('public/index.html', 'utf8');
const worker = await readFile('worker.mjs', 'utf8');
await mkdir('dist/server', { recursive: true });
await writeFile('dist/server/index.js', 'const page = ' + JSON.stringify(page) + ';\n' + worker);
