const db = require('./config/db');
async function main() {
  try {
    const [rows] = await db.query('SELECT * FROM anuncios LIMIT 1');
    console.log('TABLE OK. rows:', JSON.stringify(rows));
  } catch (e) {
    console.error('TABLE ERROR:', e.message);
  }
  process.exit(0);
}
main();
