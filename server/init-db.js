
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { connectionOptions } from './db-config.js';

const { DB_NAME } = process.env;

if (!/^\w+$/.test(DB_NAME ?? '')) {
  throw new Error('DB_NAME must contain only letters, digits and underscores');
}

const connection = await mysql.createConnection({
  ...connectionOptions,
  multipleStatements: true,
});

try {
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  await connection.query(`USE \`${DB_NAME}\``);

  const schema = await readFile(
    new URL('./schema.sql', import.meta.url),
    'utf8'
  );

  await connection.query(schema);

  console.log(`Database "${DB_NAME}" is ready.`);
} finally {
  await connection.end();
}
