import { openDb, seed, DB_PATH } from './db.js';

const db = openDb();
const added = seed(db);
const { n } = db.prepare('SELECT COUNT(*) AS n FROM poems').get();
console.log(`Seeded ${added} new poem(s); ${n} in ${DB_PATH}`);
db.close();
