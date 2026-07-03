const express = require('express');
const router = express.Router();
const { crearVacante, misVacantes, vacantesActivas, toggleVacante } = require('../controllers/vacantesController');
const { verificarToken } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(verificarToken);

// GET  /api/vacantes/mis-vacantes  — list own vacancies (comerciante)
router.get('/mis-vacantes', misVacantes);

// GET  /api/vacantes/activas       — all active vacancies (buscador)
router.get('/activas', vacantesActivas);

// POST /api/vacantes               — create new vacancy
router.post('/', crearVacante);

// PATCH /api/vacantes/:id/toggle   — toggle active/inactive
router.patch('/:id/toggle', toggleVacante);

module.exports = router;
