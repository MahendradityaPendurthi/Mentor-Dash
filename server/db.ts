import mysql from 'mysql2/promise';

export const dbName = () => process.env.DB_NAME || 'mentor_dash';

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

// Always encrypt: MySQL 8 needs TLS to check a password. A local server uses a
// self-signed certificate, so its certificate is only verified on remote hosts
// unless DB_SSL says otherwise (verify | no-verify).
function tls(host: string) {
  const mode = process.env.DB_SSL || (LOCAL_HOSTS.has(host) ? 'no-verify' : 'verify');
  if (mode !== 'verify' && mode !== 'no-verify') throw new Error('DB_SSL must be "verify" or "no-verify".');
  return { rejectUnauthorized: mode === 'verify' };
}

export const connectionOptions = () => {
  const host = process.env.DB_HOST || '127.0.0.1';
  return {
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    ssl: tls(host),
  };
};

export const createPool = () =>
  mysql.createPool({ ...connectionOptions(), database: dbName(), connectionLimit: 10, charset: 'utf8mb4' });
