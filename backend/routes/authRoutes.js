const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const loginLimiter = require('../middlewares/loginLimiter');

// POST /api/auth/login
router.post('/login', loginLimiter, authController.login);

module.exports = router;
