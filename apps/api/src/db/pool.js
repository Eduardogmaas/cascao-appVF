const { Pool } = require('pg');

if (!process.env.DATABASE_URL && !process.env.PGHOST && !process.env.POSTGRES_DB) {
  throw new Error('Configure DATABASE_URL ou as variáveis POSTGRES_DB/POSTGRES_USER/POSTGRES_PASSWORD');
}
const connection = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.PGHOST || 'localhost',
      port: Number(process.env.PGPORT || 5432),
      database: process.env.PGDATABASE || process.env.POSTGRES_DB,
      user: process.env.PGUSER || process.env.POSTGRES_USER,
      password: process.env.PGPASSWORD || process.env.POSTGRES_PASSWORD,
    };
const pool = new Pool({
  ...connection,
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
});
pool.on('error', (err) => console.error('Erro inesperado no pool PostgreSQL:', err));
module.exports = { pool };
