const db = require('../config/db');

async function run() {
  try {
    console.log("Comprobando columnas en la tabla 'productos'...");
    
    // Obtener las columnas existentes
    const [columns] = await db.query("SHOW COLUMNS FROM productos");
    const columnNames = columns.map(c => c.Field);
    
    if (!columnNames.includes('en_oferta')) {
      console.log("Agregando columna 'en_oferta'...");
      await db.query("ALTER TABLE productos ADD COLUMN en_oferta BOOLEAN DEFAULT FALSE");
      console.log("Columna 'en_oferta' agregada.");
    } else {
      console.log("La columna 'en_oferta' ya existe.");
    }
    
    if (!columnNames.includes('porcentaje_descuento')) {
      console.log("Agregando columna 'porcentaje_descuento'...");
      await db.query("ALTER TABLE productos ADD COLUMN porcentaje_descuento INT DEFAULT 0");
      console.log("Columna 'porcentaje_descuento' agregada.");
    } else {
      console.log("La columna 'porcentaje_descuento' ya existe.");
    }
    
    console.log("¡Migración completada con éxito!");
    process.exit(0);
  } catch (error) {
    console.error("Error en la migración:", error);
    process.exit(1);
  }
}

run();
