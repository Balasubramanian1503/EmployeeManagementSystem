import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import { db } from './db.js';
import { authRouter, requireAuth } from './auth.js';
import { employeeRouter } from './employees.js';

await db.query('SELECT 1'); // fail fast if MySQL is unreachable

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.use('/api/auth', authRouter);
app.use('/api/employees', requireAuth, employeeRouter);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// In production the API also serves the built React app.
const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
if (existsSync(dist)) app.use(express.static(dist));

// Express 5 forwards rejected promises from async handlers to here.
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status ?? 500;
  res.status(status).json({ error: status < 500 ? 'Bad request' : 'Server error' });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
