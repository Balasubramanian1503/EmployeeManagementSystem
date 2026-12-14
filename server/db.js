
import mysql from 'mysql2/promise';
import { connectionOptions } from './db-config.js';

const requiredVariables = [
  'DB_HOST',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
];

for (const variable of requiredVariables) {
  if (!process.env[variable]) {
    throw new Error(`Missing environment variable: ${variable}`);
  }
}

export const db = mysql.createPool({
  ...connectionOptions,
  database: process.env.DB_NAME,
  connectionLimit: 5,
  waitForConnections: true,
  queueLimit: 0,
  connectTimeout: 10000,
  dateStrings: true,
  decimalNumbers: true,
});
