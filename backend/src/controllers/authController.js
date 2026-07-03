const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ── Normalizar número de celular (quitar +57, espacios, guiones) ───────────
const normalizarCelular = (valor) => {
  let num = valor.trim().replace(/[\s\-().]/g, '');
  if (num.startsWith('+57')) num = num.slice(3);
  if (num.startsWith('57') && num.length === 12) num = num.slice(2);
  return num;
};

// ── LOGIN ──────────────────────────────────────────────────────────────────
const login = async (req, res) => {
  const { identificador, contrasena } = req.body;

  if (!identificador || !contrasena) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
  }

  try {
    // Normalize: could be email or phone (with or without +57)
    const idNormalizado = identificador.trim();
    const celularNormalizado = normalizarCelular(identificador);

    // Allow login with email OR phone number (both normalized forms)
    const result = await pool.query(
      `SELECT * FROM usuarios
       WHERE correo_electronico = $1
          OR celular = $1
          OR celular = $2
       LIMIT 1`,
      [idNormalizado, celularNormalizado]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales incorrectas.' });
    }

    const usuario = result.rows[0];
    const esValido = await bcrypt.compare(contrasena, usuario.contrasena_hash);

    if (!esValido) {
      return res.status(401).json({ message: 'Credenciales incorrectas.' });
    }

    const token = jwt.sign(
      { id_usuario: usuario.id_usuario, rol: usuario.rol },
      process.env.JWT_SECRET || 'pienda_empleo_secret',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Inicio de sesión exitoso.',
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre_completo: usuario.nombre_completo,
        celular: usuario.celular,
        correo_electronico: usuario.correo_electronico,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error('Error en login:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ── REGISTER ───────────────────────────────────────────────────────────────
const register = async (req, res) => {
  const {
    nombre_completo,
    celular,
    correo_electronico,
    contrasena,
    rol,
    direccion_residencia,
    barrio_vereda,
  } = req.body;

  if (!nombre_completo || !celular || !contrasena || !rol || !direccion_residencia || !barrio_vereda) {
    return res.status(400).json({ message: 'Los campos obligatorios no pueden estar vacíos.' });
  }

  // Normalize celular: always store without +57 prefix
  const celularNorm = normalizarCelular(celular);

  try {
    // Check if celular already exists
    const existeCelular = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE celular = $1',
      [celularNorm]
    );
    if (existeCelular.rows.length > 0) {
      return res.status(409).json({ message: 'El número de celular ya está registrado.' });
    }

    // Check if email already exists (only if provided)
    if (correo_electronico) {
      const existeCorreo = await pool.query(
        'SELECT id_usuario FROM usuarios WHERE correo_electronico = $1',
        [correo_electronico]
      );
      if (existeCorreo.rows.length > 0) {
        return res.status(409).json({ message: 'El correo electrónico ya está registrado.' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const contrasena_hash = await bcrypt.hash(contrasena, salt);

    const nuevoUsuario = await pool.query(
      `INSERT INTO usuarios (nombre_completo, celular, correo_electronico, contrasena_hash, rol)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id_usuario, nombre_completo, celular, correo_electronico, rol`,
      [
        nombre_completo,
        celularNorm,
        correo_electronico || null,
        contrasena_hash,
        rol,
      ]
    );

    const usuario = nuevoUsuario.rows[0];

    // Create profile automatically
    await pool.query(
      `INSERT INTO perfiles (id_usuario, direccion_residencia, barrio_vereda)
       VALUES ($1, $2, $3)`,
      [usuario.id_usuario, direccion_residencia, barrio_vereda]
    );

    const token = jwt.sign(
      { id_usuario: usuario.id_usuario, rol: usuario.rol },
      process.env.JWT_SECRET || 'pienda_empleo_secret',
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'Usuario registrado exitosamente.',
      token,
      usuario,
    });
  } catch (error) {
    console.error('Error en registro:', error.message);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

module.exports = { login, register };
