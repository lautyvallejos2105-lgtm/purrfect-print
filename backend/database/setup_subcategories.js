const db = require('../config/db');

async function setup() {
  try {
    console.log('🔄 Creando tabla de subcategorías...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS subcategorias (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        categoria_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE,
        UNIQUE KEY uq_sub (nombre, categoria_id)
      )
    `);
    console.log('✅ Tabla "subcategorias" creada.');

    console.log('🔄 Agregando columna subcategoria_id a la tabla de productos...');
    // Verificar si la columna ya existe
    const [cols] = await db.query('SHOW COLUMNS FROM productos LIKE "subcategoria_id"');
    if (cols.length === 0) {
      await db.query('ALTER TABLE productos ADD COLUMN subcategoria_id INT NULL');
      await db.query('ALTER TABLE productos ADD FOREIGN KEY (subcategoria_id) REFERENCES subcategorias(id) ON DELETE SET NULL');
      console.log('✅ Columna "subcategoria_id" agregada.');
    } else {
      console.log('ℹ️ La columna "subcategoria_id" ya existe.');
    }

    // Obtener las categorías existentes para mapear IDs
    const [cats] = await db.query('SELECT * FROM categorias');
    const catMap = {};
    cats.forEach(c => {
      catMap[c.nombre] = c.id;
    });

    console.log('🌱 Sembrando subcategorías por defecto...');
    const defaultSubs = [
      { nombre: 'Amoladoras', categoria: 'Herramientas Eléctricas' },
      { nombre: 'Taladros', categoria: 'Herramientas Eléctricas' },
      { nombre: 'Llaves', categoria: 'Herramientas Manuales' },
      { nombre: 'Cascos', categoria: 'Protección Personal' },
      { nombre: 'Guantes', categoria: 'Protección Personal' },
      { nombre: 'Lentes', categoria: 'Protección Personal' },
      { nombre: 'Cajas', categoria: 'Almacenamiento' }
    ];

    for (const sub of defaultSubs) {
      const catId = catMap[sub.categoria];
      if (catId) {
        await db.query('INSERT IGNORE INTO subcategorias (nombre, categoria_id) VALUES (?, ?)', [sub.nombre, catId]);
      }
    }
    console.log('✅ Subcategorías por defecto sembradas.');

    // Mapear productos existentes a las nuevas subcategorías
    console.log('🔄 Mapeando productos a las nuevas subcategorías...');
    const [subs] = await db.query('SELECT s.id, s.nombre, c.nombre as cat_nombre FROM subcategorias s JOIN categorias c ON s.categoria_id = c.id');
    const subMap = {};
    subs.forEach(s => {
      subMap[`${s.cat_nombre}:${s.nombre}`] = s.id;
    });

    const [prods] = await db.query('SELECT id, nombre, categoria FROM productos WHERE subcategoria_id IS NULL');
    for (const prod of prods) {
      let subName = '';
      if (prod.nombre.toLowerCase().includes('amoladora')) subName = 'Amoladoras';
      else if (prod.nombre.toLowerCase().includes('taladro')) subName = 'Taladros';
      else if (prod.nombre.toLowerCase().includes('llave')) subName = 'Llaves';
      else if (prod.nombre.toLowerCase().includes('casco')) subName = 'Cascos';
      else if (prod.nombre.toLowerCase().includes('guante')) subName = 'Guantes';
      else if (prod.nombre.toLowerCase().includes('antiparra')) subName = 'Lentes';
      else if (prod.nombre.toLowerCase().includes('caja')) subName = 'Cajas';

      if (subName) {
        const subId = subMap[`${prod.categoria}:${subName}`];
        if (subId) {
          await db.query('UPDATE productos SET subcategoria_id = ? WHERE id = ?', [subId, prod.id]);
        }
      }
    }
    console.log('✅ Mapeo de productos completado.');

  } catch (error) {
    console.error('❌ Error configurando subcategorías:', error);
  } finally {
    process.exit();
  }
}

setup();
