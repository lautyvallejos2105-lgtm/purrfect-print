const express = require('express');
const router = express.Router();
const promoController = require('../controllers/promoController');
const authMiddleware = require('../middlewares/authMiddleware');

// Ruta Pública (Obtener promos)
router.get('/', promoController.getPromos);

// Rutas Privadas (Administrador)
router.post('/', authMiddleware, promoController.createPromo);
router.delete('/:id', authMiddleware, promoController.deletePromo);

module.exports = router;
