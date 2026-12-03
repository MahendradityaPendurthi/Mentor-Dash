import mysql from 'mysql2/promise';

export const dbName = () => process.env.DB_NAME || 'mentor_dash';

export const connectionOptions = () => ({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
});

export const createPool = () =>
  mysql.createPool({ ...connectionOptions(), database: dbName(), connectionLimit: 10, charset: 'utf8mb4' });
