import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import DashboardComerciante from './pages/DashboardComerciante';
import DashboardBuscador from './pages/DashboardBuscador';
import DashboardAdmin from './pages/DashboardAdmin';

// ── Protected Route ────────────────────────────────────────────────────────
const PrivateRoute = ({ children, rolRequerido }) => {
  const token = localStorage.getItem('token');
  const usuarioRaw = localStorage.getItem('usuario');

  if (!token || !usuarioRaw) {
    return <Navigate to="/login" replace />;
  }

  if (rolRequerido) {
    try {
      const usuario = JSON.parse(usuarioRaw);
      if (usuario.rol !== rolRequerido) {
        // Redirect to correct dashboard based on role
        if (usuario.rol === 'Administrador') return <Navigate to="/admin" replace />;
        return <Navigate to={usuario.rol === 'Comerciante' ? '/comerciante' : '/buscador'} replace />;
      }
    } catch {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

// ── Root redirect based on auth state ─────────────────────────────────────
const RootRedirect = () => {
  const token = localStorage.getItem('token');
  const usuarioRaw = localStorage.getItem('usuario');

  if (!token || !usuarioRaw) return <Navigate to="/login" replace />;

  try {
    const usuario = JSON.parse(usuarioRaw);
    if (usuario.rol === 'Administrador') return <Navigate to="/admin" replace />;
    return <Navigate to={usuario.rol === 'Comerciante' ? '/comerciante' : '/buscador'} replace />;
  } catch {
    return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      <Route path="/recuperar-contrasena" element={<ForgotPassword />} />

      {/* Protected: Admin */}
      <Route
        path="/admin"
        element={
          <PrivateRoute rolRequerido="Administrador">
            <DashboardAdmin />
          </PrivateRoute>
        }
      />

      {/* Protected: Comerciante */}
      <Route
        path="/comerciante"
        element={
          <PrivateRoute rolRequerido="Comerciante">
            <DashboardComerciante />
          </PrivateRoute>
        }
      />

      {/* Protected: Buscador */}
      <Route
        path="/buscador"
        element={
          <PrivateRoute rolRequerido="Buscador">
            <DashboardBuscador />
          </PrivateRoute>
        }
      />

      {/* Landing page pública */}
      <Route path="/" element={<Landing />} />
      <Route path="/dashboard" element={<RootRedirect />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
