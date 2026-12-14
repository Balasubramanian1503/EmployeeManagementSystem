const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD } = process.env;

export const connectionOptions = {
  host: DB_HOST,
  port: Number(DB_PORT),
  user: DB_USER,
  password: DB_PASSWORD,
  // MySQL 8 password login without TLS needs the server's public key. Fetching it
  // is only accepted for a database on this machine; for a remote one, set up TLS.
  allowPublicKeyRetrieval: ['localhost', '127.0.0.1', '::1'].includes(DB_HOST),
};
