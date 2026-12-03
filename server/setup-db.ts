// Creates the database and tables. Safe to run repeatedly.
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { connectionOptions, dbName } from './db.ts';

const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
const connection = await mysql.createConnection(connectionOptions());
try {
  const name = mysql.escapeId(dbName(), true);
  await connection.query(`CREATE DATABASE IF NOT EXISTS ${name} CHARACTER SET utf8mb4`);
  await connection.query(`USE ${name}`);
  await connection.query(schema);
  console.log(`Database "${dbName()}" is ready.`);
} finally {
  await connection.end();
}
