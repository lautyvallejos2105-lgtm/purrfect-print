const db = require('../config/db');
const fs = require('fs');
const path = require('path');

const DEFAULTS = {
  titulo: 'Quiénes Somos',
  subtitulo: 'Detalles únicos y personalizados hechos a mano con mucho amor.',
  contenido: 'Purrfect Print Design es un emprendimiento dedicado a crear detalles únicos y personalizados hechos a mano con mucho amor.\n\nNos especializamos en etiquetas personalizadas, tarjetas, souvenirs y artículos escolares que llenan de color tus días y eventos especiales. ¡Cada pedido es único!',
  banner_url: '',
  imagen_url: '',
};

const removeUploadIfLocal = (url) => {
  if (!url || !url.startsWith('/uploads/')) return;
  const full = path.join(__dirname, '..', url);
  fs.unlink(full, () => {});
};

const getAbout = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pagina_quienes_somos WHERE id = 1');
    if (rows.length === 0) return res.json(DEFAULTS);
    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener Quiénes Somos:', error);
    res.status(500).json({ message: 'Error al cargar la sección Quiénes Somos' });
  }
};

const updateAbout = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pagina_quienes_somos WHERE id = 1');
    const prev = rows[0] || DEFAULTS;

    const titulo = (req.body.titulo ?? prev.titulo).toString().trim().slice(0, 200) || 'Quiénes Somos';
    const subtitulo = (req.body.subtitulo ?? prev.subtitulo).toString().trim().slice(0, 300);
    const contenido = (req.body.contenido ?? prev.contenido).toString().slice(0, 15000);

    let banner_url = prev.banner_url || '';
    let imagen_url = prev.imagen_url || '';

    if (req.body.eliminar_banner === 'true') {
      removeUploadIfLocal(banner_url);
      banner_url = '';
    }
    if (req.body.eliminar_imagen === 'true') {
      removeUploadIfLocal(imagen_url);
      imagen_url = '';
    }

    if (req.files?.banner?.[0]) {
      removeUploadIfLocal(prev.banner_url);
      banner_url = `/uploads/${req.files.banner[0].filename}`;
    }
    if (req.files?.imagen?.[0]) {
      removeUploadIfLocal(prev.imagen_url);
      imagen_url = `/uploads/${req.files.imagen[0].filename}`;
    }

    if (rows.length === 0) {
      await db.query(
        'INSERT INTO pagina_quienes_somos (id, titulo, subtitulo, contenido, banner_url, imagen_url) VALUES (1, ?, ?, ?, ?, ?)',
        [titulo, subtitulo, contenido, banner_url, imagen_url]
      );
    } else {
      await db.query(
        'UPDATE pagina_quienes_somos SET titulo = ?, subtitulo = ?, contenido = ?, banner_url = ?, imagen_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1',
        [titulo, subtitulo, contenido, banner_url, imagen_url]
      );
    }

    res.json({
      message: 'Página Quiénes Somos actualizada correctamente',
      data: { id: 1, titulo, subtitulo, contenido, banner_url, imagen_url },
    });
  } catch (error) {
    console.error('Error al actualizar Quiénes Somos:', error);
    res.status(500).json({ message: 'Error al guardar los cambios de Quiénes Somos' });
  }
};

module.exports = { getAbout, updateAbout };
