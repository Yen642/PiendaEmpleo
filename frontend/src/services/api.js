import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (identificador) => api.post('/auth/forgot-password', { identificador }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const vacantesService = {
  crear: (data) => api.post('/vacantes', data),
  misVacantes: () => api.get('/vacantes/mis-vacantes'),
  activas: () => api.get('/vacantes/activas'),
  toggle: (id) => api.patch(`/vacantes/${id}/toggle`),
};

export const postulacionesService = {
  postularse: (id_vacante) => api.post('/postulaciones', { id_vacante }),
  mis: () => api.get('/postulaciones/mis'),
  porVacante: (id) => api.get(`/postulaciones/vacante/${id}`),
  misCandidatos: () => api.get('/postulaciones/mis-candidatos'),
  eliminar: (id) => api.delete(`/postulaciones/${id}`),
  cambiarEstado: (id, estado) => api.patch(`/postulaciones/${id}/estado`, { estado }),
};

export const perfilService = {
  getMiPerfil: () => api.get('/perfil'),
  agregarHabilidad: (nombre_habilidad) => api.post('/perfil/habilidades', { nombre_habilidad }),
  eliminarHabilidad: (id) => api.delete(`/perfil/habilidades/${id}`),
  agregarExperiencia: (data) => api.post('/perfil/experiencia', data),
  eliminarExperiencia: (id) => api.delete(`/perfil/experiencia/${id}`),
  getCandidatos: () => api.get('/perfil/candidatos'),
  getPerfilUsuario: (id) => api.get(`/perfil/usuario/${id}`),
};

export const fotoService = {
  subir: (formData) => api.post('/foto', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  eliminar: () => api.delete('/foto'),
};

export const negocioService = {
  get: () => api.get('/negocio'),
  save: (data) => api.post('/negocio', data),
};

export const reportesService = {
  enviar: (data) => api.post('/reportes', data),
  mis: () => api.get('/reportes/mis'),
  listar: (params) => api.get('/reportes', { params }),
  noLeidos: () => api.get('/reportes/no-leidos'),
  actualizar: (id, data) => api.patch(`/reportes/${id}`, data),
};

export const adminService = {
  estadisticas: () => api.get('/admin/estadisticas'),
  listarUsuarios: (params) => api.get('/admin/usuarios', { params }),
  crearUsuario: (data) => api.post('/admin/usuarios', data),
  editarUsuario: (id, data) => api.put(`/admin/usuarios/${id}`, data),
  eliminarUsuario: (id) => api.delete(`/admin/usuarios/${id}`),
  listarVacantes: (params) => api.get('/admin/vacantes', { params }),
};

export const otpService = {
  enviar: () => api.post('/otp/enviar', { metodo: 'whatsapp' }),
  verificar: (codigo) => api.post('/otp/verificar', { codigo }),
};

export const mensajesService = {
  enviar: (data) => api.post('/mensajes', data),
  mis: () => api.get('/mensajes'),
  noLeidos: () => api.get('/mensajes/no-leidos'),
  conversaciones: () => api.get('/mensajes/conversaciones'),
  conversacion: (id_otro) => api.get(`/mensajes/conversacion/${id_otro}`),
};

export default api;
