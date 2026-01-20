import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const file = process.argv[2];
if (!file) {
  console.error('Usage: node run-sql.js <sql-file>');
  process.exit(1);
}

const sql = fs.readFileSync(path.resolve(file), 'utf8');
const { Pool } = pg;

const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: Number(process.env.PGPORT || 5432)
});

(async () => {
  try {
    await pool.query(sql);
    console.log(`OK: ${file}`);
  } catch (e) {
    console.error(`FAIL: ${file}`);
    console.error(e);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
