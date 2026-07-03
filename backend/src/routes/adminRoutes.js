const express = require('express');
const router = express.Router();
const { listarUsuarios, obtenerUsuario, crearUsuario, editarUsuario, eliminarUsuario, getEstadisticas, listarTodasVacantes } = require('../controllers/adminController');
const { verificarToken } = require('../middleware/authMiddleware');

// ── Admin middleware — only Administrador role allowed ─────────────
const soloAdmin = (req, res, next) => {
  if (req.usuario?.rol !== 'Administrador') {
    return res.status(403).json({ message: 'Acceso denegado. Solo administradores.' });
  }
  next();
};

router.use(verificarToken, soloAdmin);

// GET  /api/admin/estadisticas
router.get('/estadisticas', getEstadisticas);

// GET  /api/admin/usuarios?buscar=&rol=&pagina=&limite=
router.get('/usuarios', listarUsuarios);

// GET  /api/admin/usuarios/:id
router.get('/usuarios/:id', obtenerUsuario);

// POST /api/admin/usuarios
router.post('/usuarios', crearUsuario);

// PUT  /api/admin/usuarios/:id
router.put('/usuarios/:id', editarUsuario);

// DELETE /api/admin/usuarios/:id
router.delete('/usuarios/:id', eliminarUsuario);

// GET  /api/admin/vacantes
router.get('/vacantes', listarTodasVacantes);

module.exports = router;
