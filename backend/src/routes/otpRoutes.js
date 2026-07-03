const express = require('express');
const router = express.Router();
const { enviarOtp, verificarOtp } = require('../controllers/otpController');
const { verificarToken } = require('../middleware/authMiddleware');

router.use(verificarToken);

// POST /api/otp/enviar   — generate and send OTP
router.post('/enviar', enviarOtp);

// POST /api/otp/verificar — verify the OTP code
router.post('/verificar', verificarOtp);

module.exports = router;
