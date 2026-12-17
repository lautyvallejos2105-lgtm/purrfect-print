const db = require('../config/db');

async function setup() {
  try {
    console.log('🔄 Creando tabla de categorías...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS categorias (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tabla "categorias" creada o ya existente.');

    // Seed default categories if empty
    const [rows] = await db.query('SELECT COUNT(*) as count FROM categorias');
    if (rows[0].count === 0) {
      console.log('🌱 Sembrando categorías por defecto...');
      const defaultCategories = [
        'Herramientas Eléctricas',
        'Herramientas Manuales',
        'Protección Personal',
        'Almacenamiento'
      ];
      for (const cat of defaultCategories) {
        await db.query('INSERT IGNORE INTO categorias (nombre) VALUES (?)', [cat]);
      }
      console.log('✅ Categorías por defecto sembradas.');
    } else {
      console.log('ℹ️ Las categorías ya contienen datos.');
    }
  } catch (error) {
    console.error('❌ Error configurando categorías:', error);
  } finally {
    process.exit();
  }
}

setup();
