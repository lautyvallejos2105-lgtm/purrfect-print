const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const db = require('./config/db');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subcategoryRoutes = require('./routes/subcategoryRoutes');
const supportRoutes = require('./routes/supportRoutes');
const promoRoutes = require('./routes/promoRoutes');
const anuncioRoutes = require('./routes/anuncioRoutes');
const aboutRoutes = require('./routes/aboutRoutes');

const app = express();

// Headers de seguridad (cross-origin permitido para que el frontend cargue /uploads)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS — permite localhost en dev, GitHub Pages y Netlify en producción.
// FRONTEND_URL puede incluir una ruta (/purrfect-print/), pero CORS compara orígenes.
function toOrigin(value) {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return value;
  }
}

const allowedOrigins = [
  'http://localhost:5174',
  'http://localhost:5173',
  'http://localhost:3000',
  toOrigin(process.env.FRONTEND_URL),
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Permitir requests sin origin (Postman, curl, healthchecks, etc.)
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      origin.endsWith('.github.io') ||
      origin.endsWith('.netlify.app')
    ) {
      return callback(null, true);
    }
    callback(new Error('No permitido por CORS'));
  },
  credentials: true,
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Security-Policy', "default-src 'none'; img-src 'self'; media-src 'self'");
  },
}));

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/pedidos', orderRoutes);
app.use('/api/categorias', categoryRoutes);
app.use('/api/subcategorias', subcategoryRoutes);
app.use('/api/soporte', supportRoutes);
app.use('/api/promos', promoRoutes);
app.use('/api/anuncios', anuncioRoutes);
app.use('/api/quienes-somos', aboutRoutes);

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Tienda Purrfect Print API is running' });
});

// Ruta de verificación de base de datos
app.get('/api/db-test', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1 + 1 AS solution');
        res.json({ status: 'ok', message: 'Conectado a PostgreSQL exitosamente.', data: rows });
    } catch (error) {
        console.error('Error de conexión DB:', error);
        res.status(500).json({ status: 'error', message: 'Falla al conectar con PostgreSQL. Revisa las variables de entorno.', error: error.message });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
