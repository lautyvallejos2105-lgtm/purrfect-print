// Crea todas las tablas en PostgreSQL (vacías, sin productos).
// Soporta DATABASE_URL (Neon/Render) o variables DB_* locales.
const { Client } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

function makeClient(database) {
  if (process.env.DATABASE_URL) {
    return new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
    });
  }
  return new Client({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database,
  });
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS administradores (
  id SERIAL PRIMARY KEY,
  usuario VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS subcategorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  categoria_id INT NOT NULL REFERENCES categorias(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (nombre, categoria_id)
);
CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock INT DEFAULT 0,
  imagen_url VARCHAR(500),
  categoria VARCHAR(100),
  subcategoria_id INT REFERENCES subcategorias(id) ON DELETE SET NULL,
  activo BOOLEAN DEFAULT TRUE,
  en_oferta BOOLEAN DEFAULT FALSE,
  porcentaje_descuento INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS pedidos (
  id SERIAL PRIMARY KEY,
  nombre_cliente VARCHAR(150),
  telefono_cliente VARCHAR(50),
  direccion_envio TEXT,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  estado VARCHAR(50) DEFAULT 'Pendiente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS detalle_pedidos (
  id SERIAL PRIMARY KEY,
  pedido_id INT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id INT REFERENCES productos(id),
  nombre_producto VARCHAR(255),
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL
);
ALTER TABLE detalle_pedidos ADD COLUMN IF NOT EXISTS nombre_producto VARCHAR(255);
CREATE TABLE IF NOT EXISTS promos (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  descripcion TEXT,
  precio VARCHAR(100),
  icono VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS mensajes_soporte (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  telefono VARCHAR(50),
  asunto VARCHAR(200) NOT NULL,
  mensaje TEXT NOT NULL,
  respondido BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE mensajes_soporte ADD COLUMN IF NOT EXISTS respondido BOOLEAN DEFAULT FALSE;
CREATE TABLE IF NOT EXISTS anuncios (
  id SERIAL PRIMARY KEY,
  url_archivo VARCHAR(255) NOT NULL,
  tipo VARCHAR(50) NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS pagina_quienes_somos (
  id INT PRIMARY KEY DEFAULT 1,
  titulo VARCHAR(200) NOT NULL DEFAULT 'Quiénes Somos',
  subtitulo VARCHAR(300) DEFAULT '',
  contenido TEXT DEFAULT '',
  banner_url VARCHAR(500) DEFAULT '',
  imagen_url VARCHAR(500) DEFAULT '',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

(async () => {
  const dbName = process.env.DB_NAME || 'purrfectprint';
  try {
    if (!process.env.DATABASE_URL) {
      const admin = makeClient('postgres');
      await admin.connect();
      const r = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
      if (r.rowCount === 0) {
        await admin.query(`CREATE DATABASE "${dbName}"`);
        console.log(`Base de datos "${dbName}" creada.`);
      } else {
        console.log(`La base "${dbName}" ya existía.`);
      }
      await admin.end();
    }

    const c = makeClient(dbName);
    await c.connect();
    await c.query(SCHEMA);
    await c.end();
    console.log('Tablas listas. Ahora podés correr: node create-admin.js');
  } catch (e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
