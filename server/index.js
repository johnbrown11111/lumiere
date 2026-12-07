import express from 'express'
import { db } from './db.js'
import { login, logout, me, requireAuth } from './auth.js'
import { registerAI } from './ai.js'

const app = express()
app.use(express.json())

/* ---------- Auth ---------- */

app.post('/api/auth/login', login)
app.post('/api/auth/logout', logout)
app.get('/api/auth/me', me)

/* Everything below is public for reads (except admin-only listings) and
   protected for all mutations. */
app.use('/api', (req, res, next) => {
  const adminOnlyReads = ['/contacts', '/clients/all']
  const isPublic =
    (req.method === 'GET' && !adminOnlyReads.includes(req.path)) ||
    (req.method === 'POST' && (req.path === '/contact' || req.path.startsWith('/ai/')))
  if (isPublic) return next()
  return requireAuth(req, res, next)
})

const img = (row) => ({ from: row.tone_from, to: row.tone_to, seed: row.seed })
const reqStr = (...vals) => vals.every((v) => typeof v === 'string' && v.trim())

const modelJson = (m) => ({
  id: m.id,
  name: m.name,
  city: m.city,
  specialty: m.specialty,
  height: m.height,
  tagline: m.tagline,
  gender: m.gender,
  hair: m.hair,
  eyes: m.eyes,
  bust: m.bust,
  waist: m.waist,
  hips: m.hips,
  shoes: m.shoes,
  newFace: !!m.new_face,
  cover: img(m),
})

/* Pulls and validates the model fields shared by create and update. */
const modelFields = (body) => {
  const {
    name, city, height,
    specialty = '', tagline = '', gender = 'Female',
    hair = '', eyes = '', bust = '', waist = '', hips = '', shoes = '',
    new_face = false,
  } = body ?? {}
  if (!reqStr(name, city, height)) return { error: 'name, city and height are required' }
  if (!['Female', 'Male'].includes(gender)) return { error: 'gender must be Female or Male' }
  const t = (v) => String(v ?? '').trim()
  return {
    values: [
      t(name), t(city), t(specialty), t(height), t(tagline), gender,
      t(hair), t(eyes), t(bust), t(waist), t(hips), t(shoes),
      new_face ? 1 : 0,
    ],
  }
}

/* New records get a duotone from the house palette, keyed off the name. */
const PALETTE = [
  ['#2a2530', '#0e0d12'], ['#4a3a26', '#171009'], ['#1c2026', '#0a0c10'], ['#3a3438', '#141216'],
  ['#33261f', '#120d0a'], ['#232833', '#0c0e14'], ['#2e2a24', '#100e0b'], ['#51402a', '#191208'],
]
const pickTone = (name) => {
  const hash = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0)
  return PALETTE[Math.abs(hash) % PALETTE.length]
}
const pickSeed = () => 1 + Math.floor(Math.random() * 98)

/* ---------- Models ---------- */

app.get('/api/models', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT m.*, (SELECT COUNT(*) FROM photos p WHERE p.model_id = m.id) AS photo_count
       FROM models m ORDER BY m.name`
    )
    .all()
  res.json(rows.map((m) => ({ ...modelJson(m), photoCount: m.photo_count })))
})

app.get('/api/models/:id', (req, res) => {
  const m = db.prepare('SELECT * FROM models WHERE id = ?').get(req.params.id)
  if (!m) return res.status(404).json({ error: 'Model not found' })
  const photos = db
    .prepare('SELECT * FROM photos WHERE model_id = ? ORDER BY year DESC, id')
    .all(m.id)
  res.json({
    ...modelJson(m),
    photos: photos.map((p) => ({
      id: p.id,
      title: p.title,
      cat: p.cat,
      year: p.year,
      tall: !!p.tall,
      img: img(p),
    })),
  })
})

app.post('/api/models', (req, res) => {
  const { error, values } = modelFields(req.body)
  if (error) return res.status(400).json({ error })
  const [from, to] = pickTone(values[0])
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO models (name, city, specialty, height, tagline, gender, hair, eyes, bust, waist, hips, shoes, new_face, tone_from, tone_to, seed)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    )
    .run(...values, from, to, pickSeed())
  res.status(201).json({ id: Number(lastInsertRowid) })
})

app.put('/api/models/:id', (req, res) => {
  const { error, values } = modelFields(req.body)
  if (error) return res.status(400).json({ error })
  const { changes } = db
    .prepare(
      `UPDATE models SET name=?, city=?, specialty=?, height=?, tagline=?, gender=?,
       hair=?, eyes=?, bust=?, waist=?, hips=?, shoes=?, new_face=? WHERE id=?`
    )
    .run(...values, req.params.id)
  if (!changes) return res.status(404).json({ error: 'Model not found' })
  res.json({ ok: true })
})

app.delete('/api/models/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM models WHERE id = ?').run(req.params.id)
  if (!changes) return res.status(404).json({ error: 'Model not found' })
  res.json({ ok: true })
})

/* ---------- Photos ---------- */

app.post('/api/models/:id/photos', (req, res) => {
  const m = db.prepare('SELECT id FROM models WHERE id = ?').get(req.params.id)
  if (!m) return res.status(404).json({ error: 'Model not found' })
  const { title, cat, year, tall = false } = req.body ?? {}
  if (!reqStr(title, cat, year)) {
    return res.status(400).json({ error: 'title, cat and year are required' })
  }
  const [from, to] = pickTone(title)
  const { lastInsertRowid } = db
    .prepare('INSERT INTO photos (model_id, title, cat, year, tall, tone_from, tone_to, seed) VALUES (?,?,?,?,?,?,?,?)')
    .run(m.id, title.trim(), cat.trim(), year.trim(), tall ? 1 : 0, from, to, pickSeed())
  res.status(201).json({ id: Number(lastInsertRowid) })
})

app.delete('/api/photos/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM photos WHERE id = ?').run(req.params.id)
  if (!changes) return res.status(404).json({ error: 'Photo not found' })
  res.json({ ok: true })
})

/* ---------- Agencies ---------- */

app.get('/api/agencies', (_req, res) => {
  res.json(db.prepare('SELECT * FROM agencies ORDER BY since').all())
})

app.post('/api/agencies', (req, res) => {
  const { name, city, role, since } = req.body ?? {}
  if (!reqStr(name, city, role, since)) {
    return res.status(400).json({ error: 'name, city, role and since are required' })
  }
  const { lastInsertRowid } = db
    .prepare('INSERT INTO agencies (name, city, role, since) VALUES (?,?,?,?)')
    .run(name.trim(), city.trim(), role.trim(), since.trim())
  res.status(201).json({ id: Number(lastInsertRowid) })
})

app.put('/api/agencies/:id', (req, res) => {
  const { name, city, role, since } = req.body ?? {}
  if (!reqStr(name, city, role, since)) {
    return res.status(400).json({ error: 'name, city, role and since are required' })
  }
  const { changes } = db
    .prepare('UPDATE agencies SET name=?, city=?, role=?, since=? WHERE id=?')
    .run(name.trim(), city.trim(), role.trim(), since.trim(), req.params.id)
  if (!changes) return res.status(404).json({ error: 'Agency not found' })
  res.json({ ok: true })
})

app.delete('/api/agencies/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM agencies WHERE id = ?').run(req.params.id)
  if (!changes) return res.status(404).json({ error: 'Agency not found' })
  res.json({ ok: true })
})

/* ---------- Clients ---------- */

app.get('/api/clients', (_req, res) => {
  const rows = db.prepare('SELECT * FROM clients ORDER BY id').all()
  res.json({
    names: rows.map((c) => c.name),
    campaigns: rows
      .filter((c) => c.featured)
      .map((c) => ({ client: c.name, title: c.campaign_title, year: c.campaign_year, img: img(c) })),
  })
})

app.get('/api/clients/all', (_req, res) => {
  res.json(db.prepare('SELECT * FROM clients ORDER BY id').all())
})

app.post('/api/clients', (req, res) => {
  const { name, featured = false, campaign_title = null, campaign_year = null } = req.body ?? {}
  if (!reqStr(name)) return res.status(400).json({ error: 'name is required' })
  if (featured && !reqStr(campaign_title, campaign_year)) {
    return res.status(400).json({ error: 'featured clients need campaign_title and campaign_year' })
  }
  const [from, to] = featured ? pickTone(name) : [null, null]
  const { lastInsertRowid } = db
    .prepare('INSERT INTO clients (name, featured, campaign_title, campaign_year, tone_from, tone_to, seed) VALUES (?,?,?,?,?,?,?)')
    .run(name.trim(), featured ? 1 : 0, campaign_title, campaign_year, from, to, featured ? pickSeed() : null)
  res.status(201).json({ id: Number(lastInsertRowid) })
})

app.put('/api/clients/:id', (req, res) => {
  const { name, featured = false, campaign_title = null, campaign_year = null } = req.body ?? {}
  if (!reqStr(name)) return res.status(400).json({ error: 'name is required' })
  if (featured && !reqStr(campaign_title, campaign_year)) {
    return res.status(400).json({ error: 'featured clients need campaign_title and campaign_year' })
  }
  const [from, to] = featured ? pickTone(name) : [null, null]
  const { changes } = db
    .prepare('UPDATE clients SET name=?, featured=?, campaign_title=?, campaign_year=?, tone_from=?, tone_to=?, seed=COALESCE(seed, ?) WHERE id=?')
    .run(name.trim(), featured ? 1 : 0, campaign_title, campaign_year, from, to, featured ? pickSeed() : null, req.params.id)
  if (!changes) return res.status(404).json({ error: 'Client not found' })
  res.json({ ok: true })
})

app.delete('/api/clients/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM clients WHERE id = ?').run(req.params.id)
  if (!changes) return res.status(404).json({ error: 'Client not found' })
  res.json({ ok: true })
})

/* ---------- Settings ---------- */

const SETTING_KEYS = ['show_specialty_filters']

app.get('/api/settings', (_req, res) => {
  const rows = db.prepare('SELECT key, value FROM settings').all()
  res.json(Object.fromEntries(rows.map((r) => [r.key, r.value === '1'])))
})

app.put('/api/settings', (req, res) => {
  const entries = Object.entries(req.body ?? {}).filter(([k]) => SETTING_KEYS.includes(k))
  if (!entries.length) return res.status(400).json({ error: 'no valid settings provided' })
  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  )
  for (const [key, value] of entries) upsert.run(key, value ? '1' : '0')
  res.json({ ok: true })
})

/* ---------- Contacts ---------- */

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body ?? {}
  if (![name, email, message].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ error: 'name, email and message are required' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'invalid email address' })
  }
  const { lastInsertRowid } = db
    .prepare('INSERT INTO contacts (name, email, subject, message) VALUES (?,?,?,?)')
    .run(name.trim(), email.trim(), (subject ?? 'General enquiry').trim(), message.trim())
  res.status(201).json({ id: Number(lastInsertRowid) })
})

app.get('/api/contacts', (_req, res) => {
  res.json(db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all())
})

app.delete('/api/contacts/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM contacts WHERE id = ?').run(req.params.id)
  if (!changes) return res.status(404).json({ error: 'Contact not found' })
  res.json({ ok: true })
})

registerAI(app)
const port = process.env.PORT ?? 3001
app.listen(port, () => console.log(`Lumière API listening on http://localhost:${port}`))
