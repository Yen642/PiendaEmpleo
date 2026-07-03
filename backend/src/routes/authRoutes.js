const express = require('express');
const router = express.Router();
const { login, register } = require('../controllers/authController');
const { solicitarReset, resetPassword } = require('../controllers/forgotPasswordController');

// POST /api/auth/login
router.post('/login', login);

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/forgot-password — request reset code
router.post('/forgot-password', solicitarReset);

// POST /api/auth/reset-password — verify code + set new password
router.post('/reset-password', resetPassword);

module.exports = router;
