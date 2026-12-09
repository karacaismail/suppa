/** Tiny static server for dist/ with clean URLs (/about → /about/index.html). No dependencies. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.env.PORT || 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webm': 'video/webm', '.mp4': 'video/mp4',
};

const resolve = (urlPath) => {
  const clean = path.normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const abs = path.join(ROOT, clean);
  if (!abs.startsWith(ROOT)) return null;
  for (const c of [abs, path.join(abs, 'index.html'), abs + '.html']) {
    try { if (fs.statSync(c).isFile()) return c; } catch {}
  }
  return null;
};

http.createServer((req, res) => {
  let file = resolve(req.url);
  let status = 200;
  if (!file) {
    status = 404;
    file = req.url.startsWith('/en/') ? path.join(ROOT, 'en', '404.html') : path.join(ROOT, '404.html');
  }
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  // Development server: always revalidate. Configure long-term caching on the production host.
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`SUPPA CO → http://localhost:${PORT}`));
