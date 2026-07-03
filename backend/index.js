 const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const vacantesRoutes = require('./src/routes/vacantesRoutes');
const postulacionesRoutes = require('./src/routes/postulacionesRoutes');
const perfilRoutes = require('./src/routes/perfilRoutes');
const mensajesRoutes = require('./src/routes/mensajesRoutes');
const negocioRoutes = require('./src/routes/negocioRoutes');
const otpRoutes = require('./src/routes/otpRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const reportesRoutes = require('./src/routes/reportesRoutes');
const fotoRoutes = require('./src/routes/fotoRoutes');
const { limpiarMensajesAntiguos } = require('./src/controllers/mensajesController');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares ────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve uploaded photos as static files
app.use('/uploads', require('express').static(require('path').join(__dirname, 'uploads')));

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/vacantes', vacantesRoutes);
app.use('/api/postulaciones', postulacionesRoutes);
app.use('/api/perfil', perfilRoutes);
app.use('/api/mensajes', mensajesRoutes);
app.use('/api/negocio', negocioRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/foto', fotoRoutes);

// ── Health check ───────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PiendaEmpleo API corriendo correctamente 🚀' });
});

// ── 404 handler ────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada.' });
});

// ── Error handler ──────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Error interno del servidor.' });
});

app.listen(PORT, () => {
  console.log(`🌐 Backend PiendaEmpleo corriendo en http://localhost:${PORT}`);
  // Run cleanup immediately on startup, then every 24 hours
  limpiarMensajesAntiguos();
  setInterval(limpiarMensajesAntiguos, 24 * 60 * 60 * 1000);
});
