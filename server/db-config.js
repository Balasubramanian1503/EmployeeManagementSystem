
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_SSL,
  DB_CA_CERT
} = process.env;

const isLocal = ['localhost', '127.0.0.1', '::1'].includes(DB_HOST);

const localCaPath = fileURLToPath(
  new URL('../certificates/tidb-ca.pem', import.meta.url)
);

const caCertificate = DB_CA_CERT
  ? DB_CA_CERT.replace(/\\n/g, '\n')
  : fs.readFileSync(localCaPath, 'utf8');

export const connectionOptions = {
  host: DB_HOST,
  port: Number(DB_PORT || 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  ...(DB_SSL === 'true' && {
    ssl: {
      ca: caCertificate,
      rejectUnauthorized: true
    }
  }),
  allowPublicKeyRetrieval: isLocal
};
