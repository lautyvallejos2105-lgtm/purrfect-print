const express = require('express');
const router = express.Router();
const subcategoryController = require('../controllers/subcategoryController');
const authMiddleware = require('../middlewares/authMiddleware');

// Ruta Pública
router.get('/', subcategoryController.getSubcategorias);

// Ruta Privada (Requiere token de Administrador)
router.post('/', authMiddleware, subcategoryController.createSubcategoria);

module.exports = router;
