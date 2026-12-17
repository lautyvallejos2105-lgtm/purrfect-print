const express = require('express');
const router = express.Router();
const aboutController = require('../controllers/aboutController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

router.get('/', aboutController.getAbout);
router.put('/', authMiddleware, uploadMiddleware.aboutFields, aboutController.updateAbout);

module.exports = router;
