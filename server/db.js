import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const dir = path.dirname(fileURLToPath(import.meta.url))
export const db = new DatabaseSync(path.join(dir, 'lumiere.db'))

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS models (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    city       TEXT NOT NULL,
    specialty  TEXT NOT NULL DEFAULT '',
    height     TEXT NOT NULL,
    tagline    TEXT NOT NULL DEFAULT '',
    gender     TEXT NOT NULL DEFAULT 'Female',
    hair       TEXT NOT NULL DEFAULT '',
    eyes       TEXT NOT NULL DEFAULT '',
    bust       TEXT NOT NULL DEFAULT '',
    waist      TEXT NOT NULL DEFAULT '',
    hips       TEXT NOT NULL DEFAULT '',
    shoes      TEXT NOT NULL DEFAULT '',
    new_face   INTEGER NOT NULL DEFAULT 0,
    tone_from  TEXT NOT NULL,
    tone_to    TEXT NOT NULL,
    seed       INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS photos (
    id         INTEGER PRIMARY KEY,
    model_id   INTEGER NOT NULL REFERENCES models(id) ON DELETE CASCADE,
    title      TEXT NOT NULL,
    cat        TEXT NOT NULL,
    year       TEXT NOT NULL,
    tall       INTEGER NOT NULL DEFAULT 0,
    tone_from  TEXT NOT NULL,
    tone_to    TEXT NOT NULL,
    seed       INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS agencies (
    id     INTEGER PRIMARY KEY,
    name   TEXT NOT NULL,
    city   TEXT NOT NULL,
    role   TEXT NOT NULL,
    since  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS clients (
    id             INTEGER PRIMARY KEY,
    name           TEXT NOT NULL,
    featured       INTEGER NOT NULL DEFAULT 0,
    campaign_title TEXT,
    campaign_year  TEXT,
    tone_from      TEXT,
    tone_to        TEXT,
    seed           INTEGER
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    subject    TEXT NOT NULL,
    message    TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`)

/* Migrate databases created before the model-attribute columns existed. */
const existing = db.prepare('PRAGMA table_info(models)').all().map((c) => c.name)
const addColumn = (name, def) => {
  if (!existing.includes(name)) {
    db.exec(`ALTER TABLE models ADD COLUMN ${name} TEXT NOT NULL DEFAULT '${def}'`)
  }
}
addColumn('gender', 'Female')
for (const col of ['hair', 'eyes', 'bust', 'waist', 'hips', 'shoes']) addColumn(col, '')
if (!existing.includes('new_face')) {
  db.exec(`ALTER TABLE models ADD COLUMN new_face INTEGER NOT NULL DEFAULT 0`)
  // flag the two newest seeded faces once, so the board isn't empty
  db.exec(`UPDATE models SET new_face = 1 WHERE name IN ('Vesper Lindqvist', 'Noa Adeyemi')`)
}

db.exec(`INSERT OR IGNORE INTO settings (key, value) VALUES ('show_specialty_filters', '1')`)

const empty = db.prepare('SELECT COUNT(*) AS n FROM models').get().n === 0
if (empty) seed()
backfillAttributes()

/* Give the seeded models their attributes (no-op once filled in). */
function backfillAttributes() {
  const fill = db.prepare(
    `UPDATE models SET gender=?, hair=?, eyes=?, bust=?, waist=?, hips=?, shoes=? WHERE name=? AND hair=''`
  )
  for (const [name, ...attrs] of [
    ['Amara Solène', 'Female', 'Dark brown', 'Hazel', '84', '61', '89', '39'],
    ['Vesper Lindqvist', 'Female', 'Platinum blonde', 'Blue', '83', '60', '88', '40'],
    ['Iris Duval', 'Female', 'Auburn', 'Green', '85', '62', '90', '39'],
    ['Kaito Mori', 'Male', 'Black', 'Brown', '96', '78', '95', '43'],
    ['Noa Adeyemi', 'Female', 'Black', 'Brown', '86', '63', '91', '40'],
    ['Elsa Marchetti', 'Female', 'Chestnut', 'Amber', '84', '61', '90', '39'],
  ]) {
    fill.run(...attrs, name)
  }
}

function seed() {
  const models = [
    ['Amara Solène', 'Paris', 'Editorial', "5'11\"", 'Light and shadow, nothing else.', '#2a2530', '#0e0d12', 3],
    ['Vesper Lindqvist', 'Copenhagen', 'Runway', "6'0\"", 'Movement is the whole story.', '#1c2026', '#0a0c10', 5],
    ['Iris Duval', 'Paris', 'Beauty', "5'9\"", 'Porcelain, gold, dusk.', '#3a3438', '#141216', 8],
    ['Kaito Mori', 'Tokyo', 'Campaign', "6'1\"", 'Stillness photographs loudest.', '#232833', '#0c0e14', 9],
    ['Noa Adeyemi', 'London', 'Editorial', "5'10\"", 'Every frame a monochrome.', '#33261f', '#120d0a', 2],
    ['Elsa Marchetti', 'Milan', 'Runway', "5'11\"", 'Velvet hours, midnight ateliers.', '#33222a', '#120b0e', 10],
  ]
  const insModel = db.prepare(
    'INSERT INTO models (name, city, specialty, height, tagline, tone_from, tone_to, seed) VALUES (?,?,?,?,?,?,?,?)'
  )
  const insPhoto = db.prepare(
    'INSERT INTO photos (model_id, title, cat, year, tall, tone_from, tone_to, seed) VALUES (?,?,?,?,?,?,?,?)'
  )

  const titles = [
    ['Noir Study', 'Editorial'], ['Champagne Hour', 'Campaign'], ['Paris — FW26', 'Runway'],
    ['Porcelain', 'Beauty'], ['Silhouettes', 'Editorial'], ['Midnight Atelier', 'Campaign'],
    ['Milan — SS25', 'Runway'], ['Golden Light', 'Beauty'],
  ]
  const tones = [
    ['#2a2530', '#0e0d12'], ['#4a3a26', '#171009'], ['#1c2026', '#0a0c10'], ['#3a3438', '#141216'],
    ['#33261f', '#120d0a'], ['#232833', '#0c0e14'], ['#2e2a24', '#100e0b'], ['#51402a', '#191208'],
  ]

  models.forEach((m, mi) => {
    const { lastInsertRowid: id } = insModel.run(...m)
    titles.forEach(([title, cat], pi) => {
      const [from, to] = tones[(mi + pi) % tones.length]
      const year = String(2026 - (pi % 3))
      insPhoto.run(id, `${title} ${['I', 'II', 'III'][pi % 3]}`, cat, year, pi % 3 === 0 ? 1 : 0, from, to, mi * 10 + pi)
    })
  })

  const insAgency = db.prepare('INSERT INTO agencies (name, city, role, since) VALUES (?,?,?,?)')
  ;[
    ['Maison Nord', 'Paris', 'Mother agency', '2021'],
    ['Atelier Nove', 'Milan', 'Representation', '2022'],
    ['Vantage', 'London', 'Representation', '2023'],
    ['Meridian', 'New York', 'Representation', '2024'],
  ].forEach((a) => insAgency.run(...a))

  db.exec(`UPDATE models SET new_face = 1 WHERE name IN ('Vesper Lindqvist', 'Noa Adeyemi')`)

  const insClient = db.prepare(
    'INSERT INTO clients (name, featured, campaign_title, campaign_year, tone_from, tone_to, seed) VALUES (?,?,?,?,?,?,?)'
  )
  ;[
    ['Ombra', 1, 'Eyewear — Autumn Series', '2026', '#3b3227', '#14100a', 21],
    ['Ligne Blanche', 1, 'Couture — Nuit Campaign', '2025', '#262b36', '#0b0d12', 22],
    ['Aurel', 1, 'Fragrance — First Light', '2025', '#4d3d2b', '#171009', 23],
    ['Casa Verre', 0, null, null, null, null, null],
    ['Noor', 0, null, null, null, null, null],
    ['Studio Kade', 0, null, null, null, null, null],
    ['Élan', 0, null, null, null, null, null],
    ['Mirre', 0, null, null, null, null, null],
  ].forEach((c) => insClient.run(...c))
}
