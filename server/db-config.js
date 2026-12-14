
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_SSL,
  DB_CA
} = process.env;

const isLocal = ['localhost', '127.0.0.1', '::1'].includes(DB_HOST);

const caPath = fileURLToPath(
  new URL('../certificates/tidb-ca.pem', import.meta.url)
);

let ssl;

if (DB_SSL === 'true') {
  const ca = DB_CA || fs.readFileSync(caPath, 'utf8');

  ssl = {
    ca,
    rejectUnauthorized: true
  };
}

export const connectionOptions = {
  host: DB_HOST,
  port: Number(DB_PORT || 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  ...(ssl && { ssl }),
  allowPublicKeyRetrieval: isLocal
};
