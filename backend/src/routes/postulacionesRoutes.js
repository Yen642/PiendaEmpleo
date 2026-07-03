const express = require('express');
const router = express.Router();
const { postularse, misPostulaciones, postulacionesPorVacante, candidatosDelComerciante, eliminarPostulacion, cambiarEstadoPostulacion } = require('../controllers/postulacionesController');
const { verificarToken } = require('../middleware/authMiddleware');

router.use(verificarToken);

// POST /api/postulaciones          — apply to a vacancy (buscador)
router.post('/', postularse);

// GET  /api/postulaciones/mis      — my applications (buscador)
router.get('/mis', misPostulaciones);

// GET  /api/postulaciones/vacante/:id — applicants for a vacancy (comerciante)
router.get('/vacante/:id', postulacionesPorVacante);

// GET  /api/postulaciones/mis-candidatos — all applicants to comerciante's vacancies
router.get('/mis-candidatos', candidatosDelComerciante);

// DELETE /api/postulaciones/:id — buscador retracts application
router.delete('/:id', eliminarPostulacion);

// PATCH  /api/postulaciones/:id/estado — comerciante changes application status
router.patch('/:id/estado', cambiarEstadoPostulacion);

module.exports = router;
