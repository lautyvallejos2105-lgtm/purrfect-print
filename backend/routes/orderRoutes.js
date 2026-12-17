const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middlewares/authMiddleware');

// RUTA PÚBLICA (Cliente anónimo)
router.post('/', orderController.createPedido);

// RUTAS PRIVADAS (Administrador)
router.get('/', authMiddleware, orderController.getPedidos);
router.put('/:id/estado', authMiddleware, orderController.updateEstadoPedido);
router.delete('/:id', authMiddleware, orderController.deletePedido);

module.exports = router;
