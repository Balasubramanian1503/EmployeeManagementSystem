
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import { db } from './db.js';
import { authRouter, requireAuth } from './auth.js';
import { employeeRouter } from './employees.js';

const app = express();

app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.use('/api/auth', authRouter);
app.use('/api/employees', requireAuth, employeeRouter);
app.use('/api', (req, res) =>
  res.status(404).json({ error: 'Not found' })
);

const dist = fileURLToPath(
  new URL('../client/dist', import.meta.url)
);

if (existsSync(dist)) {
  app.use(express.static(dist));
}

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status ?? 500;
  res.status(status).json({
    error: status < 500 ? 'Bad request' : 'Server error'
  });
});

export default app;

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 4000;

  app.listen(port, async () => {
    try {
      await db.query('SELECT 1');
      console.log(`API listening on http://localhost:${port}`);
    } catch (error) {
      console.error('Database connection failed:', error);
      process.exit(1);
    }
  });
}
