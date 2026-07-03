import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import './Login.css';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(1);
  const [identificador, setIdentificador] = useState('');
  const [idUsuario, setIdUsuario] = useState(null);
  const [codigoDebug, setCodigoDebug] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mostrarPass, setMostrarPass] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    if (!identificador.trim()) return;
    setCargando(true);
    setError('');
    try {
      const { data } = await authService.forgotPassword(identificador.trim());
      setIdUsuario(data.id_usuario);
      setMensaje(data.message);
      if (data.codigo_debug) {
        setCodigoDebug(data.codigo_debug);
        setCodigo(data.codigo_debug);
      }
      setPaso(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al enviar el código.');
    } finally {
      setCargando(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (nuevaPassword !== confirmarPassword) { setError('Las contraseñas no coinciden.'); return; }
    if (nuevaPassword.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return; }
    setCargando(true);
    setError('');
    try {
      const { data } = await authService.resetPassword({ id_usuario: idUsuario, codigo: codigo.trim(), nueva_contrasena: nuevaPassword });
      setPaso(3);
      setMensaje(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Código incorrecto o expirado.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="lp-wrapper">
      {/* Background */}
      <div className="lp-bg">
        {/* Card */}
        <div className="lp-card">
          {/* Logo */}
          <div className="lp-logo-area">
            <img src="/src/img/logo.png" alt="PiendaEmpleo" className="lp-logo" />
            <span className="lp-brand">PiendaEmpleo</span>
          </div>

          {/* ── PASO 1: Ingresar identificador ── */}
          {paso === 1 && (
            <>
              <h1 className="lp-title">¿Olvidaste tu contraseña?</h1>
              <p className="lp-subtitle">Ingresa tu correo o número de celular</p>

              {error && (
                <div className="lp-error">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {error}
                </div>
              )}

              <form onSubmit={handleSolicitarCodigo} noValidate>
                <div className="lp-field">
                  <label className="lp-label">Correo electrónico o número de celular</label>
                  <div className="lp-input-wrap">
                    <span className="lp-input-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                    </span>
                    <input
                      type="text"
                      className="lp-input"
                      placeholder="ejemplo@correo.com o 3XXXXXXXXX"
                      value={identificador}
                      onChange={(e) => { setIdentificador(e.target.value); setError(''); }}
                      autoFocus
                      disabled={cargando}
                    />
                  </div>
                </div>

                <button type="submit" className="lp-btn" disabled={cargando || !identificador.trim()}>
                  {cargando ? (
                    <span className="lp-btn-loading">
                      <span className="lp-spinner" />
                      Enviando...
                    </span>
                  ) : 'Enviar código de recuperación'}
                </button>
              </form>
            </>
          )}

          {/* ── PASO 2: Código + nueva contraseña ── */}
          {paso === 2 && (
            <>
              <h1 className="lp-title">Crea nueva contraseña</h1>
              <p className="lp-subtitle">{mensaje}</p>

              {codigoDebug && (
                <div style={{ background: '#fef9c3', border: '1px solid #fde047', borderRadius: '10px', padding: '10px 14px', marginBottom: '14px', fontSize: '0.82rem', color: '#854d0e', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
                  🔧 <strong>Dev:</strong> código = <strong style={{ letterSpacing: '0.2em' }}>{codigoDebug}</strong>
                </div>
              )}

              {error && (
                <div className="lp-error">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {error}
                </div>
              )}

              <form onSubmit={handleResetPassword} noValidate>
                {/* Código */}
                <div className="lp-field">
                  <label className="lp-label">Código de verificación (6 dígitos)</label>
                  <div className="lp-input-wrap">
                    <span className="lp-input-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </span>
                    <input
                      type="text"
                      className="lp-input"
                      placeholder="000000"
                      maxLength={6}
                      value={codigo}
                      onChange={(e) => { setCodigo(e.target.value.replace(/\D/g, '')); setError(''); }}
                      style={{ letterSpacing: '0.3em', fontWeight: 700, fontSize: '1.1rem', textAlign: 'center' }}
                      disabled={cargando}
                    />
                  </div>
                </div>

                {/* Nueva contraseña */}
                <div className="lp-field">
                  <label className="lp-label">Nueva contraseña</label>
                  <div className="lp-input-wrap">
                    <span className="lp-input-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </span>
                    <input
                      type={mostrarPass ? 'text' : 'password'}
                      className="lp-input"
                      placeholder="Mínimo 6 caracteres"
                      value={nuevaPassword}
                      onChange={(e) => { setNuevaPassword(e.target.value); setError(''); }}
                      disabled={cargando}
                    />
                    <button type="button" className="lp-eye-btn" onClick={() => setMostrarPass(!mostrarPass)} tabIndex={-1}>
                      {mostrarPass ? (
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

                {/* Confirmar contraseña */}
                <div className="lp-field">
                  <label className="lp-label">Confirmar nueva contraseña</label>
                  <div className="lp-input-wrap">
                    <span className="lp-input-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </span>
                    <input
                      type={mostrarPass ? 'text' : 'password'}
                      className="lp-input"
                      placeholder="Repite la contraseña"
                      value={confirmarPassword}
                      onChange={(e) => { setConfirmarPassword(e.target.value); setError(''); }}
                      disabled={cargando}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="lp-btn"
                  disabled={cargando || codigo.length !== 6 || !nuevaPassword || !confirmarPassword}
                >
                  {cargando ? (
                    <span className="lp-btn-loading">
                      <span className="lp-spinner" />
                      Actualizando...
                    </span>
                  ) : '✅ Restablecer contraseña'}
                </button>
              </form>

              <button
                onClick={() => { setPaso(1); setError(''); setCodigoDebug(''); setCodigo(''); setNuevaPassword(''); setConfirmarPassword(''); }}
                style={{ background: 'transparent', border: 'none', color: '#008000', fontSize: '0.82rem', cursor: 'pointer', marginTop: '10px', width: '100%', fontFamily: 'Inter, sans-serif' }}
              >
                ← Volver
              </button>
            </>
          )}

          {/* ── PASO 3: Éxito ── */}
          {paso === 3 && (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: '4rem', marginBottom: '12px' }}>✅</div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a1a2e', marginBottom: '8px' }}>
                ¡Contraseña actualizada!
              </h2>
              <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '24px', lineHeight: 1.6 }}>
                {mensaje}
              </p>
              <button className="lp-btn" onClick={() => navigate('/login')}>
                Ir al inicio de sesión
              </button>
            </div>
          )}

          {/* Footer links */}
          {paso !== 3 && (
            <div className="lp-links">
              <Link to="/login" className="lp-link lp-link-muted">← Volver al inicio de sesión</Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer bar */}
      <footer className="lp-footer">
        <img src="/src/img/logo.png" alt="Logo" className="lp-footer-logo" />
        <span className="lp-footer-brand">PIENDAEMPLEO</span>
      </footer>
    </div>
  );
};

export default ForgotPassword;
