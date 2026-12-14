import { Router } from 'express';
import { db } from './db.js';

const PAGE_SIZE = 8;
// Column names cannot be bound as parameters, so only these are accepted.
const SORTABLE = ['id', 'name', 'email', 'department', 'salary', 'joined_on'];

function parseEmployee(body = {}) {
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const department = String(body.department ?? '').trim();
  const salaryText = String(body.salary ?? '').trim();
  const salary = Number(salaryText);
  const joined_on = String(body.joined_on ?? '');
  const date = new Date(`${joined_on}T00:00:00Z`);

  let error = null;
  if (!name || name.length > 100) error = 'Name is required (max 100 characters)';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) error = 'Enter a valid email';
  else if (!department || department.length > 60) error = 'Department is required (max 60 characters)';
  else if (!salaryText || !Number.isFinite(salary) || salary < 0 || salary >= 1e10) error = 'Enter a valid salary';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(joined_on) || Number.isNaN(date.getTime())
           || !date.toISOString().startsWith(joined_on) || joined_on < '1000') error = 'Enter a valid joining date';

  return { error, values: [name, email, department, salary, joined_on] };
}

function duplicateEmail(err, res) {
  if (err.code !== 'ER_DUP_ENTRY') throw err;
  res.status(409).json({ error: 'Another employee already uses that email' });
}

export const employeeRouter = Router();

// READ: search, sort and paginate
employeeRouter.get('/', async (req, res) => {
  const search = String(req.query.search ?? '').trim();
  const sort = SORTABLE.includes(req.query.sort) ? req.query.sort : 'id';
  const order = req.query.order === 'asc' ? 'ASC' : 'DESC';

  const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
  const where = search ? 'WHERE name LIKE ? OR email LIKE ? OR department LIKE ?' : '';
  const params = search ? [like, like, like] : [];

  const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM employees ${where}`, params);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(req.query.page)) || 1));

  const [rows] = await db.query(
    `SELECT id, name, email, department, salary, joined_on FROM employees ${where}
     ORDER BY ${sort} ${order}, id ${order} LIMIT ? OFFSET ?`,
    [...params, PAGE_SIZE, (page - 1) * PAGE_SIZE],
  );
  res.json({ rows, total, page, pages });
});

// CREATE
employeeRouter.post('/', async (req, res) => {
  const { error, values } = parseEmployee(req.body);
  if (error) return res.status(400).json({ error });
  try {
    const [result] = await db.execute(
      'INSERT INTO employees (name, email, department, salary, joined_on) VALUES (?, ?, ?, ?, ?)',
      values,
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    duplicateEmail(err, res);
  }
});

// UPDATE
employeeRouter.put('/:id', async (req, res) => {
  const { error, values } = parseEmployee(req.body);
  if (error) return res.status(400).json({ error });
  try {
    const [result] = await db.execute(
      'UPDATE employees SET name = ?, email = ?, department = ?, salary = ?, joined_on = ? WHERE id = ?',
      [...values, Number(req.params.id) || 0],
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'That record no longer exists' });
    res.status(204).end();
  } catch (err) {
    duplicateEmail(err, res);
  }
});

// DELETE
employeeRouter.delete('/:id', async (req, res) => {
  const [result] = await db.execute('DELETE FROM employees WHERE id = ?', [Number(req.params.id) || 0]);
  if (!result.affectedRows) return res.status(404).json({ error: 'That record no longer exists' });
  res.status(204).end();
});
