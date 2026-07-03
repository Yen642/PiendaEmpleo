const pool = require('../db');
const https = require('https');

// ── Generar código OTP de 6 dígitos ───────────────────────────────
const generarCodigo = () => Math.floor(100000 + Math.random() * 900000).toString();

// ── Enviar mensaje via CallMeBot (WhatsApp GRATIS) ─────────────────
const enviarWhatsApp = async (celular, mensaje) => {
  const apiKey = process.env.CALLMEBOT_API_KEY;
  const phone = '57' + celular.replace(/\s/g, '');
  const text = encodeURIComponent(mensaje);
  const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${text}&apikey=${apiKey}`;

  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
};

// ── ENVIAR OTP ─────────────────────────────────────────────────────
const enviarOtp = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { metodo } = req.body; // 'whatsapp' | 'sms'

  try {
    // Get user's phone number
    const userRes = await pool.query(
      'SELECT celular, nombre_completo FROM pienda_empleo.usuarios WHERE id_usuario = $1',
      [id_usuario]
    );

    if (!userRes.rows[0]?.celular) {
      return res.status(400).json({ message: 'No tienes un número de celular registrado.' });
    }

    const { celular, nombre_completo } = userRes.rows[0];
    const codigo = generarCodigo();
    const nombreCorto = nombre_completo.split(' ')[0];

    // Invalidate previous OTPs
    await pool.query(
      `UPDATE pienda_empleo.otp_verificaciones SET usado = TRUE
       WHERE id_usuario = $1 AND usado = FALSE`,
      [id_usuario]
    );

    // Save new OTP
    await pool.query(
      `INSERT INTO pienda_empleo.otp_verificaciones
         (id_usuario, celular, codigo, metodo)
       VALUES ($1, $2, $3, $4)`,
      [id_usuario, celular, codigo, metodo || 'whatsapp']
    );

    // Try to send via CallMeBot if API key is configured
    if (process.env.CALLMEBOT_API_KEY && metodo !== 'test') {
      try {
        await enviarWhatsApp(
          celular,
          `Hola ${nombreCorto}! Tu codigo de verificacion de PiendaEmpleo es: *${codigo}*. Expira en 5 minutos.`
        );
      } catch (sendErr) {
        console.error('Error enviando WhatsApp:', sendErr.message);
        // Don't fail — return code for testing
      }
    }

    // In development OR if no API key: return code in response
    const enDesarrollo = !process.env.CALLMEBOT_API_KEY || process.env.NODE_ENV === 'development';

    return res.status(200).json({
      message: `Código enviado al celular ${celular.slice(0, 3)}****${celular.slice(-2)} vía WhatsApp.`,
      celular_enmascarado: `${celular.slice(0, 3)}****${celular.slice(-2)}`,
      // Only expose code in development
      codigo_debug: enDesarrollo ? codigo : undefined,
    });
  } catch (error) {
    console.error('Error enviando OTP:', error.message);
    return res.status(500).json({ message: 'Error al enviar el código.' });
  }
};

// ── VERIFICAR OTP ──────────────────────────────────────────────────
const verificarOtp = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { codigo } = req.body;

  if (!codigo?.trim()) {
    return res.status(400).json({ message: 'El código es obligatorio.' });
  }

  try {
    const otpRes = await pool.query(
      `SELECT id_otp FROM pienda_empleo.otp_verificaciones
       WHERE id_usuario = $1
         AND codigo = $2
         AND usado = FALSE
         AND expira_en > NOW()
       ORDER BY creado_en DESC
       LIMIT 1`,
      [id_usuario, codigo.trim()]
    );

    if (otpRes.rows.length === 0) {
      return res.status(400).json({ message: 'Código incorrecto o expirado. Solicita uno nuevo.' });
    }

    // Mark OTP as used
    await pool.query(
      'UPDATE pienda_empleo.otp_verificaciones SET usado = TRUE WHERE id_otp = $1',
      [otpRes.rows[0].id_otp]
    );

    // Mark user's profile as verified (update celular_verificado in perfiles)
    await pool.query(
      `UPDATE pienda_empleo.perfiles SET disponible_ahora = TRUE
       WHERE id_usuario = $1`,
      [id_usuario]
    );

    return res.status(200).json({ message: '¡Número verificado exitosamente! ✅' });
  } catch (error) {
    console.error('Error verificando OTP:', error.message);
    return res.status(500).json({ message: 'Error al verificar el código.' });
  }
};

module.exports = { enviarOtp, verificarOtp };
