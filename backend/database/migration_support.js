const db = require('../config/db');

async function run() {
  try {
    console.log("Creando tabla 'mensajes_soporte'...");
    await db.query(`
      CREATE TABLE IF NOT EXISTS mensajes_soporte (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        telefono VARCHAR(50),
        asunto VARCHAR(200) NOT NULL,
        mensaje TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("¡Tabla 'mensajes_soporte' creada con éxito!");
    process.exit(0);
  } catch (error) {
    console.error("Error al crear tabla mensajes_soporte:", error);
    process.exit(1);
  }
}

run();
