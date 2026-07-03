const express = require('express');
const router = express.Router();
const { enviarReporte, listarReportes, actualizarReporte, contarNoLeidos, misReportes } = require('../controllers/reportesController');
const { verificarToken } = require('../middleware/authMiddleware');

router.use(verificarToken);

// POST /api/reportes       — any user sends a report
router.post('/', enviarReporte);

// GET /api/reportes/mis    — user sees their own reports
router.get('/mis', misReportes);

// Admin-only routes
const soloAdmin = (req, res, next) => {
  if (req.usuario?.rol !== 'Administrador') return res.status(403).json({ message: 'Solo administradores.' });
  next();
};

// GET /api/reportes         — admin lists all reports
router.get('/', soloAdmin, listarReportes);

// GET /api/reportes/no-leidos
router.get('/no-leidos', soloAdmin, contarNoLeidos);

// PATCH /api/reportes/:id  — admin updates report status
router.patch('/:id', soloAdmin, actualizarReporte);

module.exports = router;
