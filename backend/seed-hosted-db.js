// Carga datos iniciales en una base PostgreSQL alojada (Neon/Render).
// Requiere DATABASE_URL. Ejecutar después de setup-db.js.
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL');
  process.exit(1);
}

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
});

const initSql = fs.readFileSync(path.join(__dirname, 'database', 'init_postgres.sql'), 'utf8');
const seedStart = initSql.indexOf('-- INSERCIÓN DE DATOS INICIALES');
const seedSql = seedStart >= 0 ? initSql.slice(seedStart) : '';

const extrasSql = `
INSERT INTO promos (titulo, descripcion, precio, icono)
SELECT v.titulo, v.descripcion, v.precio, v.icono
FROM (VALUES
  ('Etiquetas escolares', 'Personalizalas con nombre, grado y personaje favorito.', 'Desde $2.500', '🏷️'),
  ('Planchas de stickers', 'Diseños kawaii troquelados en papel fotográfico brillante.', 'Desde $3.000', '✨'),
  ('Agendas y cuadernos', 'Tapa dura, hojas gruesas y acabados laminados.', 'Desde $8.500', '📒'),
  ('Combos vuelta a clases', 'Todo lo que necesitás para arrancar el año.', 'Desde $15.000', '🎒')
) AS v(titulo, descripcion, precio, icono)
WHERE NOT EXISTS (SELECT 1 FROM promos);

INSERT INTO pagina_quienes_somos (id, titulo, subtitulo, contenido, banner_url, imagen_url)
SELECT 1,
       'Quiénes Somos',
       'Detalles únicos y personalizados hechos a mano con mucho amor.',
       'Purrfect Print Design es un emprendimiento dedicado a crear detalles únicos y personalizados hechos a mano con mucho amor.\n\nNos especializamos en etiquetas personalizadas, tarjetas, souvenirs y artículos escolares que llenan de color tus días y eventos especiales. ¡Cada pedido es único!',
       '',
       ''
WHERE NOT EXISTS (SELECT 1 FROM pagina_quienes_somos WHERE id = 1);
`;

(async () => {
  try {
    await client.connect();
    if (seedSql) await client.query(seedSql);
    await client.query(extrasSql);
    const counts = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM productos) AS productos,
        (SELECT COUNT(*) FROM categorias) AS categorias,
        (SELECT COUNT(*) FROM promos) AS promos
    `);
    console.log('Datos iniciales cargados:', counts.rows[0]);
  } catch (error) {
    console.error('Error al cargar datos:', error.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
})();
