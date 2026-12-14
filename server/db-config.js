
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const {
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_SSL,
  DB_CA_CERT,
} = process.env;

const isLocal = ['localhost', '127.0.0.1', '::1'].includes(DB_HOST);

let ssl;

if (DB_SSL === 'true') {
  let ca;

  if (DB_CA_CERT) {
    ca = DB_CA_CERT.replace(/\\n/g, '\n');
  } else {
    const caPath = fileURLToPath(
      new URL('../certificates/tidb-ca.pem', import.meta.url)
    );

    ca = fs.readFileSync(caPath, 'utf8');
  }

  ssl = {
    ca,
    rejectUnauthorized: true,
  };
}

export const connectionOptions = {
  host: DB_HOST,
  port: Number(DB_PORT || 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  ...(ssl && { ssl }),
  allowPublicKeyRetrieval: isLocal,
};
