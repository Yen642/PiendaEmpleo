const express = require('express');
const router = express.Router();
const { upload, subirFoto, eliminarFoto } = require('../controllers/fotoController');
const { verificarToken } = require('../middleware/authMiddleware');

router.use(verificarToken);

// POST /api/foto — upload/update profile photo
router.post('/', upload.single('foto'), subirFoto);

// DELETE /api/foto — remove profile photo
router.delete('/', eliminarFoto);

module.exports = router;
