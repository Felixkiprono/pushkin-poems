# стихи — Russian poems in a terminal

A small Node.js app that keeps a set of **original Russian poems** (written for this project) in a
file-based **SQLite** database and shows them on a single terminal-style page that plays as a
slideshow.

- **Server:** Node's built-in `node:http` — no framework.
- **Database:** Node's built-in `node:sqlite` — the file lives at `data/poems.db` and is created and
  seeded automatically on first start. No dependencies to install.
- **Page:** `public/index.html` — poems type themselves out line by line and advance on their own.

## Run

Requires Node.js 22.13 or newer.

```bash
npm start
```

Open http://localhost:3000.

Re-seed (adds any new poems from `src/poems.js`):

```bash
npm run seed
```

## Controls

| Key / command    | Does                          |
| ---------------- | ----------------------------- |
| `←` / `→`        | previous / next poem          |
| `space`          | pause / resume the slideshow  |
| `r`, `random`    | random poem (picked by SQLite)|
| `ls`             | list all poems                |
| `open <n|slug>`  | open a poem                   |
| `clear`, `help`  | clear screen, show help       |

## API

| Route                    | Returns                       |
| ------------------------ | ----------------------------- |
| `GET /api/poems`         | list (id, slug, title, year)  |
| `GET /api/poems/:id`     | one poem by id or slug        |
| `GET /api/poems/random`  | a random poem                 |
| `GET /api/health`        | `{ "ok": true }`              |

## Adding poems

Add an entry to `src/poems.js` (unique `slug`) and run `npm run seed`, or restart the server.

Env: `PORT` (default 3000), `DB_PATH` (default `data/poems.db`).
