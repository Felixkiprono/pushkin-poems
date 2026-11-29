import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, seed } from './src/db.js';

const here = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const db = openDb();
seed(db); // first run creates data/poems.db and fills it

const listPoems = db.prepare('SELECT id, slug, title, title_en AS titleEn, year FROM poems ORDER BY year, id');
const getPoem = db.prepare('SELECT id, slug, title, title_en AS titleEn, year, body FROM poems WHERE id = ? OR slug = ?');
const randomPoem = db.prepare('SELECT id, slug, title, title_en AS titleEn, year, body FROM poems ORDER BY RANDOM() LIMIT 1');

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname.replace(/\/+$/, '') || '/';

  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });

  try {
    if (path === '/') {
      const html = await readFile(resolve(here, 'public', 'index.html'), 'utf8');
      return send(res, 200, html, 'text/html; charset=utf-8');
    }
    if (path === '/api/health') return send(res, 200, { ok: true });
    if (path === '/api/poems') return send(res, 200, listPoems.all());
    if (path === '/api/poems/random') return send(res, 200, randomPoem.get());

    const m = path.match(/^\/api\/poems\/([\w-]+)$/);
    if (m) {
      const poem = getPoem.get(/^\d+$/.test(m[1]) ? Number(m[1]) : -1, m[1]);
      return poem ? send(res, 200, poem) : send(res, 404, { error: 'Poem not found' });
    }
    return send(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error(err);
    return send(res, 500, { error: 'Server error' });
  }
});

server.listen(PORT, () => console.log(`Poems on http://localhost:${PORT}`));
