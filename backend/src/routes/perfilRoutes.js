const express = require('express');
const router = express.Router();
const {
  getMiPerfil,
  agregarHabilidad,
  eliminarHabilidad,
  agregarExperiencia,
  eliminarExperiencia,
  getCandidatos,
  getPerfilUsuario,
} = require('../controllers/perfilController');
const { verificarToken } = require('../middleware/authMiddleware');

router.use(verificarToken);

// GET  /api/perfil          — get full profile + habilidades + experiencia
router.get('/', getMiPerfil);

// POST /api/perfil/habilidades           — add skill
router.post('/habilidades', agregarHabilidad);

// DELETE /api/perfil/habilidades/:id     — remove skill
router.delete('/habilidades/:id', eliminarHabilidad);

// POST /api/perfil/experiencia           — add work experience
router.post('/experiencia', agregarExperiencia);

// DELETE /api/perfil/experiencia/:id     — remove work experience
router.delete('/experiencia/:id', eliminarExperiencia);

// GET /api/perfil/candidatos             — get buscadores with skills (for comerciante feed)
router.get('/candidatos', getCandidatos);

// GET /api/perfil/usuario/:id            — get public profile of a specific user
router.get('/usuario/:id', getPerfilUsuario);

module.exports = router;
