const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const isProd = !!process.env.DATABASE_URL || process.env.NODE_ENV === 'production';

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
    })
  : new Pool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'purrfectprint',
      port: parseInt(process.env.DB_PORT || '5432', 10),
    });

function convertQuery(sql, params = []) {
  let paramIndex = 1;
  let pgSql = sql.replace(/\?/g, () => `$${paramIndex++}`);

  const trimmed = pgSql.trim();
  if (/^INSERT\s+INTO/i.test(trimmed) && !/RETURNING/i.test(trimmed)) {
    pgSql += ' RETURNING id';
  }

  return { pgSql, params };
}

function formatResult(sql, res) {
  const trimmed = sql.trim();
  const isInsert = /^INSERT\s+INTO/i.test(trimmed);
  const isUpdateOrDelete = /^(UPDATE|DELETE)/i.test(trimmed);

  const meta = {
    affectedRows: res.rowCount || 0,
    insertId: isInsert && res.rows && res.rows.length > 0 ? res.rows[0].id : null,
  };

  const rows = res.rows || [];
  if (isInsert || isUpdateOrDelete) {
    return [meta, res.fields];
  }
  return [rows, res.fields];
}

const db = {
  async query(sql, params = []) {
    const { pgSql, params: pgParams } = convertQuery(sql, params);
    const res = await pool.query(pgSql, pgParams);
    return formatResult(sql, res);
  },

  async execute(sql, params = []) {
    return this.query(sql, params);
  },

  async getConnection() {
    const client = await pool.connect();

    return {
      async query(sql, params = []) {
        const { pgSql, params: pgParams } = convertQuery(sql, params);
        const res = await client.query(pgSql, pgParams);
        return formatResult(sql, res);
      },
      async execute(sql, params = []) {
        return this.query(sql, params);
      },
      async beginTransaction() {
        await client.query('BEGIN');
      },
      async commit() {
        await client.query('COMMIT');
      },
      async rollback() {
        await client.query('ROLLBACK');
      },
      release() {
        client.release();
      }
    };
  }
};

module.exports = db;
