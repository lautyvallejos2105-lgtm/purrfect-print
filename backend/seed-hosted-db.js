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
  ('Etiquetas escolares', 'Personalizalas con nombre, grado y personaje favorito.', '2500', '🏷️'),
  ('Planchas de stickers', 'Diseños kawaii troquelados en papel fotográfico brillante.', '3000', '✨'),
  ('Agendas y cuadernos', 'Tapa dura, hojas gruesas y acabados laminados.', '8500', '📒'),
  ('Combos vuelta a clases', 'Todo lo que necesitás para arrancar el año.', '15000', '🎒')
) AS v(titulo, descripcion, precio, icono)
WHERE NOT EXISTS (SELECT 1 FROM promos);

UPDATE promos SET precio = CASE titulo
  WHEN 'Etiquetas escolares' THEN '2500'
  WHEN 'Planchas de stickers' THEN '3000'
  WHEN 'Agendas y cuadernos' THEN '8500'
  WHEN 'Combos vuelta a clases' THEN '15000'
END
WHERE titulo IN ('Etiquetas escolares', 'Planchas de stickers', 'Agendas y cuadernos', 'Combos vuelta a clases');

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
    const existing = await client.query('SELECT COUNT(*)::int AS n FROM productos');
    if (Number(existing.rows[0].n) === 0 && seedSql) await client.query(seedSql);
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
