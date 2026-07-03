const express = require('express');
const router = express.Router();
const { enviarMensaje, misMensajes, misConversaciones, getConversacion, contarNoLeidos } = require('../controllers/mensajesController');
const { verificarToken } = require('../middleware/authMiddleware');

router.use(verificarToken);

// POST /api/mensajes                        — send a message
router.post('/', enviarMensaje);

// GET  /api/mensajes                        — flat list (legacy)
router.get('/', misMensajes);

// GET  /api/mensajes/no-leidos              — count unread
router.get('/no-leidos', contarNoLeidos);

// GET  /api/mensajes/conversaciones         — list of conversation partners
router.get('/conversaciones', misConversaciones);

// GET  /api/mensajes/conversacion/:id_otro  — full thread with a user
router.get('/conversacion/:id_otro', getConversacion);

module.exports = router;
