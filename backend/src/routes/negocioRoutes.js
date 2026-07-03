const express = require('express');
const router = express.Router();
const { getMiNegocio, upsertMiNegocio } = require('../controllers/negocioController');
const { verificarToken } = require('../middleware/authMiddleware');

router.use(verificarToken);

// GET  /api/negocio   — get my business info + stats
router.get('/', getMiNegocio);

// POST /api/negocio   — create or update my business
router.post('/', upsertMiNegocio);

module.exports = router;
