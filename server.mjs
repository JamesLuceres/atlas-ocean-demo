// Zero-dependency static server for the Atlas replica.
// Serves clean URLs like /book and /voyages/<slug> from the matching .html file.
// Run: node atlas-ocean-demo/server.mjs   (PORT env var overrides 5050)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 5050;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

async function resolveFile(pathname) {
  const rel = normalize(decodeURIComponent(pathname)).replace(/^[\\/]+/, '');
  const candidates = rel === '' || rel === '.' ? ['index.html'] : [rel, `${rel}.html`, join(rel, 'index.html')];
  for (const candidate of candidates) {
    const full = join(root, candidate);
    if (!full.startsWith(root + sep) || full.endsWith('server.mjs')) continue;
    try {
      if ((await stat(full)).isFile()) return full;
    } catch { /* try next */ }
  }
  return null;
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const file = await resolveFile(pathname);
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404</h1><p><a href="/">Back to Atlas Ocean Voyages</a></p>');
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  res.end(await readFile(file));
}).listen(port, () => {
  console.log(`Atlas Ocean demo running at http://localhost:${port}`);
});
