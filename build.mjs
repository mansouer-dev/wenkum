// التجميع: node build.mjs [عنوان الخادم] [مجلد الناتج]
import { buildSync } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const HOST = process.argv[2] || 'wss://wenkum.supermansouer.workers.dev', OUT = process.argv[3] || '.', URL = 'https://mansouer-dev.github.io/wenkum/';
const opt = { bundle: true, minify: true, write: false, charset: 'utf8', legalComments: 'none' };
const js = buildSync({ ...opt, entryPoints: ['src/app.js'], format: 'esm', target: ['safari15', 'chrome90'] }).outputFiles[0].text.replaceAll('__HOST__', HOST);
const css = buildSync({ ...opt, entryPoints: ['src/style.css'], external: ['*.woff'] }).outputFiles[0].text;
const v = crypto.createHash('sha256').update(js + css).digest('hex').slice(0, 8);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'app.js'), js); fs.writeFileSync(path.join(OUT, 'style.css'), css);
fs.writeFileSync(path.join(OUT, 'index.html'), fs.readFileSync('src/page.html', 'utf8').replaceAll('__HOST__', HOST).replaceAll('__URL__', URL).replaceAll('__V__', v));
console.log('js', js.length >> 10, 'KB css', css.length >> 10, 'KB', v);
