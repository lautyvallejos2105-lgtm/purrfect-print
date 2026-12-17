const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');
const authMiddleware = require('../middlewares/authMiddleware');

// Ruta Pública (Enviar mensaje)
router.post('/', supportController.createMessage);

// Ruta Privada (Ver mensajes - requiere token de administrador)
router.get('/', authMiddleware, supportController.getMessages);
router.patch('/:id/respondido', authMiddleware, supportController.setReplied);
router.delete('/:id', authMiddleware, supportController.deleteMessage);

module.exports = router;
