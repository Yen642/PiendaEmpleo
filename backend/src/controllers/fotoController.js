const pool = require('../db');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// ── Multer storage config ─────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const nombre = `foto_${req.usuario.id_usuario}_${Date.now()}${ext}`;
    cb(null, nombre);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP.'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

// ── SUBIR / ACTUALIZAR FOTO ───────────────────────────────────────
const subirFoto = async (req, res) => {
  const { id_usuario } = req.usuario;

  if (!req.file) {
    return res.status(400).json({ message: 'No se recibió ninguna imagen.' });
  }

  const fotoUrl = `/uploads/${req.file.filename}`;

  try {
    // Get old photo to delete it
    const oldRes = await pool.query(
      'SELECT foto_perfil FROM pienda_empleo.perfiles WHERE id_usuario = $1',
      [id_usuario]
    );

    if (oldRes.rows[0]?.foto_perfil) {
      const oldPath = path.join(__dirname, '../../uploads', path.basename(oldRes.rows[0].foto_perfil));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    // Update profile photo — profile is always created on registration
    const updated = await pool.query(
      `UPDATE pienda_empleo.perfiles SET foto_perfil = $1 WHERE id_usuario = $2`,
      [fotoUrl, id_usuario]
    );

    // If no profile row exists yet, create one
    if (updated.rowCount === 0) {
      await pool.query(
        `INSERT INTO pienda_empleo.perfiles (id_usuario, foto_perfil) VALUES ($1, $2)`,
        [id_usuario, fotoUrl]
      );
    }

    return res.status(200).json({
      message: 'Foto actualizada correctamente.',
      foto_perfil: fotoUrl,
    });
  } catch (error) {
    console.error('Error subiendo foto:', error.message);
    // Delete uploaded file on error
    const filePath = path.join(__dirname, '../../uploads', req.file.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    return res.status(500).json({ message: 'Error al guardar la foto.' });
  }
};

// ── ELIMINAR FOTO ─────────────────────────────────────────────────
const eliminarFoto = async (req, res) => {
  const { id_usuario } = req.usuario;
  try {
    const result = await pool.query(
      'SELECT foto_perfil FROM pienda_empleo.perfiles WHERE id_usuario = $1',
      [id_usuario]
    );

    if (result.rows[0]?.foto_perfil) {
      const filePath = path.join(__dirname, '../../uploads', path.basename(result.rows[0].foto_perfil));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await pool.query(
      'UPDATE pienda_empleo.perfiles SET foto_perfil = NULL WHERE id_usuario = $1',
      [id_usuario]
    );

    return res.status(200).json({ message: 'Foto eliminada.' });
  } catch (error) {
    console.error('Error eliminando foto:', error.message);
    return res.status(500).json({ message: 'Error al eliminar la foto.' });
  }
};

module.exports = { upload, subirFoto, eliminarFoto };
