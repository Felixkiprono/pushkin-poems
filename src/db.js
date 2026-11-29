// SQLite storage using Node's built-in driver (node:sqlite) — no native dependencies.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { poems } from './poems.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const DB_PATH = process.env.DB_PATH || resolve(root, 'data', 'poems.db');

export function openDb() {
  mkdirSync(dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS poems (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      slug      TEXT    NOT NULL UNIQUE,
      title     TEXT    NOT NULL,
      title_en  TEXT    NOT NULL,
      year      INTEGER NOT NULL,
      body      TEXT    NOT NULL
    );
  `);
  return db;
}

// Insert any poems from src/poems.js that are not in the database yet.
export function seed(db) {
  const insert = db.prepare(
    `INSERT OR IGNORE INTO poems (slug, title, title_en, year, body)
     VALUES (?, ?, ?, ?, ?)`
  );
  let added = 0;
  for (const p of poems) {
    const r = insert.run(p.slug, p.title, p.titleEn, p.year, p.body.trim());
    added += Number(r.changes);
  }
  return added;
}
