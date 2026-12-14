import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { db } from './db.js';

const { JWT_SECRET } = process.env;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('Set JWT_SECRET in .env to a random string of at least 32 characters');
}

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.COOKIE_SECURE === 'true',
};
const allowRegistration = process.env.ALLOW_REGISTRATION === 'true';

// Compared against when the username does not exist, so both cases take as long.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Try again in a few minutes.' },
});

function startSession(res, user) {
  const token = jwt.sign({ sub: String(user.id), username: user.username }, JWT_SECRET, {
    expiresIn: '2h',
  });
  res.cookie('token', token, { ...cookieOptions, maxAge: 2 * 60 * 60 * 1000 });
}

export function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies.token, JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: Number(payload.sub), username: payload.username };
    next();
  } catch {
    res.status(401).json({ error: 'Please sign in' });
  }
}

export const authRouter = Router();

authRouter.post('/register', limiter, async (req, res) => {
  if (!allowRegistration) return res.status(403).json({ error: 'Registration is disabled' });

  const username = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');
  if (!/^\w{3,50}$/.test(username)) {
    return res.status(400).json({ error: 'Username: 3-50 letters, digits or underscores' });
  }
  // bcrypt only reads the first 72 bytes
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'Password must be 8-72 characters' });
  }

  try {
    const [result] = await db.execute(
      'INSERT INTO users (username, password_hash) VALUES (?, ?)',
      [username, await bcrypt.hash(password, 12)],
    );
    const user = { id: result.insertId, username };
    startSession(res, user);
    res.status(201).json({ user });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Username is taken' });
    throw err;
  }
});

authRouter.post('/login', limiter, async (req, res) => {
  const username = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');
  const [[row]] = await db.execute(
    'SELECT id, username, password_hash FROM users WHERE username = ?',
    [username],
  );
  const ok = await bcrypt.compare(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !ok) return res.status(401).json({ error: 'Wrong username or password' });

  const user = { id: row.id, username: row.username };
  startSession(res, user);
  res.json({ user });
});

authRouter.post('/logout', (req, res) => {
  res.clearCookie('token', cookieOptions).status(204).end();
});

authRouter.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
