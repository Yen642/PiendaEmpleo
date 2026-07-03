const pool = require('../db');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

// ── Generar código de 6 dígitos ───────────────────────────────────
const generarCodigo = () => Math.floor(100000 + Math.random() * 900000).toString();

// ── Transporter Gmail ──────────────────────────────────────────────
const crearTransporter = () => nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER || 'yeniferiles123@gmail.com',
    pass: process.env.GMAIL_APP_PASSWORD, // App Password de Gmail
  },
});

// ── SOLICITAR CÓDIGO DE RECUPERACIÓN ──────────────────────────────
const solicitarReset = async (req, res) => {
  const { identificador } = req.body; // email o celular

  if (!identificador?.trim()) {
    return res.status(400).json({ message: 'Ingresa tu correo o número de celular.' });
  }

  const esEmail = identificador.includes('@');

  try {
    // Find user by email or phone
    let userRes;
    if (esEmail) {
      userRes = await pool.query(
        `SELECT id_usuario, nombre_completo, correo_electronico, celular
         FROM pienda_empleo.usuarios
         WHERE correo_electronico = $1`,
        [identificador.trim().toLowerCase()]
      );
    } else {
      const celularLimpio = identificador.replace(/\s/g, '').replace('+57', '');
      userRes = await pool.query(
        `SELECT id_usuario, nombre_completo, correo_electronico, celular
         FROM pienda_empleo.usuarios
         WHERE celular = $1`,
        [celularLimpio]
      );
    }

    if (userRes.rows.length === 0) {
      // Don't reveal if user exists
      return res.status(200).json({
        message: 'Si el usuario existe, recibirá el código de recuperación.',
        metodo: esEmail ? 'email' : 'celular',
      });
    }

    const user = userRes.rows[0];
    const codigo = generarCodigo();
    const nombreCorto = user.nombre_completo.split(' ')[0];

    // Save OTP (reuse otp_verificaciones table with metodo='reset')
    await pool.query(
      `DELETE FROM pienda_empleo.otp_verificaciones
       WHERE id_usuario = $1 AND metodo = 'reset'`,
      [user.id_usuario]
    );

    await pool.query(
      `INSERT INTO pienda_empleo.otp_verificaciones
         (id_usuario, celular, codigo, metodo)
       VALUES ($1, $2, $3, 'reset')`,
      [user.id_usuario, user.celular || '000', codigo]
    );

    // Send via email or phone mock
    let codigoDebug = undefined;

    if (esEmail && process.env.GMAIL_APP_PASSWORD) {
      try {
        const transporter = crearTransporter();
        await transporter.sendMail({
          from: `"PiendaEmpleo 🌿" <${process.env.GMAIL_USER || 'yeniferiles123@gmail.com'}>`,
          to: user.correo_electronico,
          subject: 'Código para recuperar tu contraseña — PiendaEmpleo',
          html: `
            <div style="font-family:Inter,sans-serif;max-width:500px;margin:0 auto;padding:24px;background:#f4f5f7;border-radius:16px;">
              <div style="text-align:center;margin-bottom:20px;">
                <h2 style="color:#1a1a2e;font-size:1.4rem;margin:0">PiendaEmpleo 🌿</h2>
                <p style="color:#6b7280;font-size:0.85rem">Tu red de conexión laboral en Piendamó</p>
              </div>
              <div style="background:#fff;border-radius:12px;padding:24px;text-align:center;">
                <p style="color:#374151;font-size:0.95rem;margin-bottom:20px">
                  Hola <strong>${nombreCorto}</strong>, recibimos una solicitud para restablecer tu contraseña.
                </p>
                <div style="background:#f0fdf4;border-radius:10px;padding:20px;margin:16px 0;border:2px solid #bbf7d0;">
                  <p style="color:#6b7280;font-size:0.82rem;margin:0 0 8px">Tu código de verificación es:</p>
                  <p style="color:#008000;font-size:2.5rem;font-weight:800;letter-spacing:0.4em;margin:0">${codigo}</p>
                  <p style="color:#9ca3af;font-size:0.75rem;margin:8px 0 0">Expira en 5 minutos</p>
                </div>
                <p style="color:#9ca3af;font-size:0.78rem;margin-top:16px">
                  Si no solicitaste este código, ignora este mensaje.
                </p>
              </div>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error('Error enviando email:', emailErr.message);
        codigoDebug = codigo; // fallback to debug
      }
    } else {
      // No email config or phone: return code as mock
      codigoDebug = codigo;
    }

    return res.status(200).json({
      message: esEmail
        ? `Código enviado a ${user.correo_electronico.replace(/(.{3}).*(@.*)/, '$1***$2')}`
        : `Código generado para el celular ${(user.celular || '---').slice(0,3)}****${(user.celular || '---').slice(-2)}`,
      metodo: esEmail ? 'email' : 'celular',
      id_usuario: user.id_usuario,
      codigo_debug: codigoDebug,
    });
  } catch (error) {
    console.error('Error en forgot password:', error.message);
    return res.status(500).json({ message: 'Error al procesar la solicitud.' });
  }
};

// ── VERIFICAR CÓDIGO Y CAMBIAR CONTRASEÑA ─────────────────────────
const resetPassword = async (req, res) => {
  const { id_usuario, codigo, nueva_contrasena } = req.body;

  if (!id_usuario || !codigo || !nueva_contrasena) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
  }

  if (nueva_contrasena.length < 6) {
    return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres.' });
  }

  try {
    // Verify OTP
    const otpRes = await pool.query(
      `SELECT id_otp FROM pienda_empleo.otp_verificaciones
       WHERE id_usuario = $1
         AND codigo = $2
         AND metodo = 'reset'
         AND usado = FALSE
         AND expira_en > NOW()
       LIMIT 1`,
      [id_usuario, codigo.trim()]
    );

    if (otpRes.rows.length === 0) {
      return res.status(400).json({ message: 'Código incorrecto o expirado.' });
    }

    // Mark as used
    await pool.query(
      'UPDATE pienda_empleo.otp_verificaciones SET usado = TRUE WHERE id_otp = $1',
      [otpRes.rows[0].id_otp]
    );

    // Hash new password and update
    const hash = await bcrypt.hash(nueva_contrasena, 10);
    await pool.query(
      'UPDATE pienda_empleo.usuarios SET contrasena_hash = $1 WHERE id_usuario = $2',
      [hash, id_usuario]
    );

    return res.status(200).json({ message: '¡Contraseña actualizada exitosamente! Ya puedes iniciar sesión.' });
  } catch (error) {
    console.error('Error en reset password:', error.message);
    return res.status(500).json({ message: 'Error al restablecer la contraseña.' });
  }
};

module.exports = { solicitarReset, resetPassword };
