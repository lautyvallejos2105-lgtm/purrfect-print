const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// Rutas Públicas (No requieren token)
router.get('/', productController.getProductos);
router.get('/:id', productController.getProductoById);

// Rutas Privadas (Requieren token)
router.post('/', authMiddleware, uploadMiddleware.single('imagen'), productController.createProducto);
router.put('/:id', authMiddleware, uploadMiddleware.single('imagen'), productController.updateProducto);
router.delete('/:id', authMiddleware, productController.deleteProducto);

module.exports = router;
