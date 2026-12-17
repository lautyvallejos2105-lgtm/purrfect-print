const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middlewares/authMiddleware');

// Ruta Pública
router.get('/', categoryController.getCategorias);

// Ruta Privada (Requiere token de Administrador)
router.post('/', authMiddleware, categoryController.createCategoria);
router.delete('/:id', authMiddleware, categoryController.deleteCategoria);

module.exports = router;
