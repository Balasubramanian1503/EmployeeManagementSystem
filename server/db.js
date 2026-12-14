import mysql from 'mysql2/promise';
import { connectionOptions } from './db-config.js';

export const db = mysql.createPool({
  ...connectionOptions,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  dateStrings: true,     // keep DATE values as YYYY-MM-DD (no timezone shifting)
  decimalNumbers: true,  // return DECIMAL columns as numbers
});
