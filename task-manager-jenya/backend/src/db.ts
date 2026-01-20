import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: Number(process.env.PGPORT || 5432)
});

export const query = (text: string, params: any[] = []) => pool.query(text, params);

export async function connectDb() {
  await pool.query('SELECT 1');
  console.log('PostgreSQL connected');
}
