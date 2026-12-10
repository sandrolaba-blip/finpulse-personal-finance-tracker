const fs = require('fs');
const path = require('path');
const db = require('../server/config/db');

async function initializeDatabaseIfEmpty() {
  console.log('Connecting to PostgreSQL to verify the application schema.');
  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1)', [741293]);

    const { rows } = await client.query(`
      SELECT
        to_regclass('public.categories') AS categories,
        to_regclass('public.transactions') AS transactions,
        to_regclass('public.savings_goals') AS savings_goals
    `);
    const existingTables = Object.values(rows[0]).filter(Boolean).length;

    if (existingTables === 0) {
      const schema = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
      const seed = fs.readFileSync(path.join(__dirname, '..', 'database', 'seed.sql'), 'utf8');
      await client.query(schema);
      await client.query(seed);
      console.log('Database initialized and seeded.');
    } else if (existingTables !== 3) {
      throw new Error('Database schema is incomplete; refusing to modify existing tables.');
    }

    await client.query('COMMIT');
    console.log('Application database is ready.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

initializeDatabaseIfEmpty()
  .then(() => require('../server/server'))
  .catch(async (error) => {
    console.error('Failed to initialize the application database:', error);
    await db.pool.end();
    process.exitCode = 1;
  });
