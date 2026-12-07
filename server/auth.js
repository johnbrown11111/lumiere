import crypto from 'node:crypto'

const PASSWORD = process.env.ADMIN_PASSWORD ?? 'lumiere-admin'
if (!process.env.ADMIN_PASSWORD) {
  console.warn('⚠  ADMIN_PASSWORD not set — using default password "lumiere-admin"')
}

const COOKIE = 'lumiere_admin'
const SESSION_TTL_MS = 8 * 60 * 60 * 1000
const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000

const sessions = new Map() // token -> expiry timestamp
const attempts = new Map() // ip -> { count, until }

const sha = (s) => crypto.createHash('sha256').update(s).digest()
const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b))

const getToken = (req) =>
  req.headers.cookie
    ?.split(/;\s*/)
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)

const isAuthed = (req) => {
  const token = getToken(req)
  if (!token) return false
  const expiry = sessions.get(token)
  if (!expiry) return false
  if (Date.now() > expiry) {
    sessions.delete(token)
    return false
  }
  return true
}

export function login(req, res) {
  const ip = req.ip ?? 'unknown'
  const a = attempts.get(ip)
  if (a && a.count >= MAX_ATTEMPTS && Date.now() < a.until) {
    return res.status(429).json({ error: 'Too many attempts — try again in 15 minutes' })
  }

  const { password } = req.body ?? {}
  if (typeof password !== 'string' || !safeEqual(password, PASSWORD)) {
    attempts.set(ip, { count: (a?.count ?? 0) + 1, until: Date.now() + LOCKOUT_MS })
    return res.status(401).json({ error: 'Incorrect password' })
  }

  attempts.delete(ip)
  const token = crypto.randomBytes(32).toString('hex')
  sessions.set(token, Date.now() + SESSION_TTL_MS)
  res.setHeader(
    'Set-Cookie',
    `${COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}`
  )
  res.json({ ok: true })
}

export function logout(req, res) {
  const token = getToken(req)
  if (token) sessions.delete(token)
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`)
  res.json({ ok: true })
}

export function me(req, res) {
  res.json({ authenticated: isAuthed(req) })
}

export function requireAuth(req, res, next) {
  if (!isAuthed(req)) return res.status(401).json({ error: 'Authentication required' })
  next()
}
