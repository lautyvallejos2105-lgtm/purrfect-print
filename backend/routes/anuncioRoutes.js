const express = require('express');
const router = express.Router();
const anuncioController = require('../controllers/anuncioController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// Obtener anuncios públicos
router.get('/', anuncioController.getAnuncios);

// Subir anuncio (requiere token y subida de archivo)
router.post('/', authMiddleware, uploadMiddleware.single('archivo'), anuncioController.createAnuncio);

// Eliminar anuncio (requiere token)
router.delete('/:id', authMiddleware, anuncioController.deleteAnuncio);

module.exports = router;
