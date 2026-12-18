import { existsSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';

const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = join(import.meta.dir, 'dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
};

function serveStatic(pathname: string): Response {
  if (!existsSync(DIST_DIR)) {
    return new Response(
      'The app hasn’t been built yet. Run "bun run build", then start the server again.',
      { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } },
    );
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  if (decoded === '' || decoded === '/') decoded = '/index.html';

  const relative = decoded.replace(/^\/+/, '');
  let filePath = resolve(DIST_DIR, relative);
  if (filePath !== DIST_DIR && !filePath.startsWith(DIST_DIR + sep)) {
    return new Response('Forbidden', { status: 403 });
  }

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    // Paths without a file extension fall back to the single-page app shell.
    if (extname(relative) !== '') return new Response('Not found', { status: 404 });
    filePath = join(DIST_DIR, 'index.html');
    if (!existsSync(filePath)) return new Response('Not found', { status: 404 });
  }

  const ext = extname(filePath).toLowerCase();
  const isHashedAsset = filePath.startsWith(join(DIST_DIR, 'assets') + sep);
  return new Response(Bun.file(filePath), {
    headers: {
      'content-type': MIME_TYPES[ext] ?? 'application/octet-stream',
      'cache-control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    },
  });
}

const server = Bun.serve({
  port: PORT,
  fetch(req) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405 });
    }
    const url = new URL(req.url);
    return serveStatic(url.pathname);
  },
});

console.log(`Leia’s Birthday Bingo running at http://localhost:${server.port}`);
