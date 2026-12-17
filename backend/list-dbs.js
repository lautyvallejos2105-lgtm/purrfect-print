const mysql = require('mysql2/promise');

(async () => {
  try {
    const c = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'Lautaro2105.'
    });
    const [rows] = await c.query('SHOW DATABASES');
    console.log('Bases de datos disponibles:');
    rows.forEach(r => console.log(' -', Object.values(r)[0]));
    await c.end();
  } catch (e) {
    console.error('Error:', e.message);
  }
})();
