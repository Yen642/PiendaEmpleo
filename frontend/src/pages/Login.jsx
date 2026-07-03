import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ identificador: '', contrasena: '' });
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.identificador.trim() || !form.contrasena.trim()) {
      setError('Por favor completa todos los campos.');
      return;
    }
    setCargando(true);
    setError('');
    try {
      const { data } = await authService.login(form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
      const destino = data.usuario.rol === 'Comerciante' ? '/comerciante' : '/buscador';
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="lp-wrapper">
      {/* ── Background section ── */}
      <div className="lp-bg">
        {/* Floating card */}
        <div className="lp-card">
          {/* Logo */}
          <div className="lp-logo-area">
            <img src="/src/img/logo.png" alt="PiendaEmpleo" className="lp-logo" />
            <span className="lp-brand">PiendaEmpleo</span>
          </div>

          <h1 className="lp-title">Inicia sesión</h1>
          <p className="lp-subtitle">Tu red de conexión laboral en Piendamó</p>

          {/* Error */}
          {error && (
            <div className="lp-error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="lp-field">
              <label className="lp-label">Correo electrónico o celular</label>
              <div className="lp-input-wrap">
                <span className="lp-input-icon">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </span>
                <input
                  type="text"
                  name="identificador"
                  className="lp-input"
                  placeholder="usuario@correo.com o 3xx xxx xxxx"
                  value={form.identificador}
                  onChange={handleChange}
                  autoComplete="username"
                  disabled={cargando}
                />
              </div>
            </div>

            <div className="lp-field">
              <label className="lp-label">Contraseña</label>
              <div className="lp-input-wrap">
                <span className="lp-input-icon">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type={mostrarContrasena ? 'text' : 'password'}
                  name="contrasena"
                  className="lp-input"
                  placeholder="Tu contraseña"
                  value={form.contrasena}
                  onChange={handleChange}
                  autoComplete="current-password"
                  disabled={cargando}
                />
                <button
                  type="button"
                  className="lp-eye-btn"
                  onClick={() => setMostrarContrasena(!mostrarContrasena)}
                  aria-label="Mostrar/ocultar contraseña"
                >
                  {mostrarContrasena ? (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className="lp-btn" disabled={cargando}>
              {cargando ? (
                <span className="lp-btn-loading">
                  <span className="lp-spinner" />
                  Ingresando...
                </span>
              ) : 'INGRESAR'}
            </button>
          </form>

          {/* Links */}
          <div className="lp-links">
            <p className="lp-link-text">
              ¿No tienes cuenta?{' '}
              <Link to="/registro" className="lp-link">Regístrate aquí</Link>
            </p>
            <Link to="/recuperar-contrasena" className="lp-link lp-link-muted">¿Olvidaste tu contraseña?</Link>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="lp-footer">
        <img src="/src/img/logo.png" alt="Logo" className="lp-footer-logo" />
        <span className="lp-footer-brand">PIENDAEMPLEO</span>
      </footer>
    </div>
  );
};

export default Login;
