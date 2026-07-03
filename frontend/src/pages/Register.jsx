import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService, fotoService } from '../services/api';
import './Auth.css';

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre_completo: '',
    celular: '',
    correo_electronico: '',
    contrasena: '',
    confirmar_contrasena: '',
    rol: 'Buscador',
    direccion_residencia: '',
    barrio_vereda: '',
  });
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [fotoPreview, setFotoPreview] = useState(null);
  const [fotoFile, setFotoFile] = useState(null);
  const fotoRef = useRef(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.nombre_completo.trim()) return setError('El nombre completo es obligatorio.');
    if (!form.celular.trim()) return setError('El número de celular es obligatorio.');
    if (!form.contrasena.trim()) return setError('La contraseña es obligatoria.');
    if (form.contrasena !== form.confirmar_contrasena) return setError('Las contraseñas no coinciden.');
    if (form.contrasena.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    if (!form.direccion_residencia.trim()) return setError('La dirección de residencia es obligatoria.');
    if (!form.barrio_vereda.trim()) return setError('La referencia local (barrio/vereda) es obligatoria.');

    setCargando(true);
    try {
      const payload = {
        nombre_completo: form.nombre_completo,
        celular: form.celular,
        correo_electronico: form.correo_electronico || undefined,
        contrasena: form.contrasena,
        rol: form.rol,
        direccion_residencia: form.direccion_residencia,
        barrio_vereda: form.barrio_vereda,
      };
      const { data } = await authService.register(payload);
      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));

      // Upload photo if selected
      if (fotoFile) {
        try {
          const fd = new FormData();
          fd.append('foto', fotoFile);
          await fotoService.subir(fd);
        } catch (fotoErr) {
          console.warn('No se pudo subir la foto:', fotoErr.message);
        }
      }

      setExito('Registro exitoso! Redirigiendo...');
      const destino = data.usuario.rol === 'Comerciante' ? '/comerciante' : '/buscador';
      setTimeout(() => navigate(destino, { replace: true }), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  const EyeIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );

  const EyeOffIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );

  return (
    <div className="auth-container">
      <div className="auth-card auth-card-register">

        <div className="auth-header">
          <div className="auth-logo">
            <img src="/src/img/logo.png" alt="Logo PiendaEmpleo" className="auth-logo-img" />
          </div>
          <div className="auth-header-text">
            <h1 className="auth-title">
              Registrate en <span className="brand-name">PiendaEmpleo</span>
            </h1>
            <p className="auth-subtitle">Tu red de conexion laboral en Piendamo</p>
          </div>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              <span className="alert-icon">!</span>
              {error}
            </div>
          )}
          {exito && (
            <div className="alert alert-success" role="alert">
              <span className="alert-icon">V</span>
              {exito}
            </div>
          )}

          {/* ── Fila 1: Nombre Completo (ancho completo) ── */}
          <div className="form-field-full">
            <div className="field-label">Nombre Completo</div>
            <div className="input-group input-group-with-action">
              <span className="input-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </span>
              <input
                type="text"
                name="nombre_completo"
                className="auth-input"
                placeholder="Nombre completo"
                value={form.nombre_completo}
                onChange={handleChange}
                disabled={cargando}
              />
            </div>
            <p className="field-note">
              *Nota: El numero de celular es obligatorio en todos los registros para la verificacion local
            </p>
          </div>

          {/* ── Fila 2: Celular + Correo ── */}
          <div className="form-row-2col">
            <div className="form-field">
              <div className="field-label">Numero de Celular</div>
              <div className="input-group">
                <span className="input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
                    <line x1="12" y1="18" x2="12.01" y2="18"/>
                  </svg>
                </span>
                <span className="input-prefix">+57</span>
                <input
                  type="tel"
                  name="celular"
                  className="auth-input auth-input-with-prefix"
                  placeholder="3xx xxx xxxx"
                  value={form.celular}
                  onChange={handleChange}
                  disabled={cargando}
                />
              </div>
            </div>

            <div className="form-field">
              <div className="field-label">
                Correo Electronico <span className="field-optional">(Opcional)</span>
              </div>
              <div className="input-group">
                <span className="input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input
                  type="email"
                  name="correo_electronico"
                  className="auth-input"
                  placeholder="ejemplo@correo.com"
                  value={form.correo_electronico}
                  onChange={handleChange}
                  disabled={cargando}
                />
              </div>
            </div>
          </div>

          {/* ── Fila 3: Direccion + Barrio/Vereda ── */}
          <div className="form-row-2col">
            <div className="form-field">
              <div className="field-label">Direccion de Residencia</div>
              <div className="input-group">
                <span className="input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9 22 9 12 15 12 15 22"/>
                  </svg>
                </span>
                <input
                  type="text"
                  name="direccion_residencia"
                  className="auth-input"
                  placeholder="Carrera 4 # 10-20"
                  value={form.direccion_residencia}
                  onChange={handleChange}
                  disabled={cargando}
                />
              </div>
            </div>

            <div className="form-field">
              <div className="field-label">Referencia Local (Barrio/Vereda)</div>
              <div className="input-group">
                <span className="input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                </span>
                <input
                  type="text"
                  name="barrio_vereda"
                  className="auth-input"
                  placeholder="Vereda La Quina"
                  value={form.barrio_vereda}
                  onChange={handleChange}
                  disabled={cargando}
                />
              </div>
            </div>
          </div>

          {/* ── Fila 4: Contrasena + Confirmar ── */}
          <div className="form-row-2col">
            <div className="form-field">
              <div className="field-label">Contrasena</div>
              <div className="input-group">
                <span className="input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type={mostrarContrasena ? 'text' : 'password'}
                  name="contrasena"
                  className="auth-input"
                  placeholder="Min. 6 caracteres"
                  value={form.contrasena}
                  onChange={handleChange}
                  disabled={cargando}
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setMostrarContrasena(!mostrarContrasena)}
                  aria-label="Mostrar/ocultar contrasena"
                >
                  {mostrarContrasena ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            <div className="form-field">
              <div className="field-label">Confirmar Contrasena</div>
              <div className="input-group">
                <span className="input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type="password"
                  name="confirmar_contrasena"
                  className="auth-input"
                  placeholder="Repite tu contrasena"
                  value={form.confirmar_contrasena}
                  onChange={handleChange}
                  disabled={cargando}
                />
              </div>
            </div>
          </div>

          {/* ── Foto de perfil (opcional) ── */}
          <div className="form-field-full" style={{ textAlign: 'center', marginBottom: '8px' }}>
            <div className="field-label" style={{ textAlign: 'left' }}>Foto de Perfil <span className="field-optional">(Opcional)</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
              <div
                onClick={() => fotoRef.current?.click()}
                style={{
                  width: '72px', height: '72px', borderRadius: '50%',
                  border: '2px dashed #008000', cursor: 'pointer', overflow: 'hidden',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: '#f0fdf4', flexShrink: 0, transition: 'border-color 0.2s',
                }}
              >
                {fotoPreview ? (
                  <img src={fotoPreview} alt="Foto" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#008000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                  </svg>
                )}
              </div>
              <div>
                <button type="button" onClick={() => fotoRef.current?.click()}
                  style={{ padding: '7px 14px', background: 'transparent', border: '1.5px solid #008000', borderRadius: '8px', color: '#008000', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>
                  {fotoPreview ? '📷 Cambiar foto' : '📷 Agregar foto'}
                </button>
                {fotoPreview && (
                  <button type="button" onClick={() => { setFotoPreview(null); setFotoFile(null); }}
                    style={{ marginLeft: '8px', padding: '7px 10px', background: 'transparent', border: '1.5px solid #dc2626', borderRadius: '8px', color: '#dc2626', fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>
                    ✕
                  </button>
                )}
                <p style={{ fontSize: '0.7rem', color: '#9ca3af', margin: '4px 0 0' }}>JPG, PNG o WEBP · Máx. 5MB</p>
              </div>
            </div>
            <input
              ref={fotoRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setFotoFile(file);
                  const reader = new FileReader();
                  reader.onload = (ev) => setFotoPreview(ev.target.result);
                  reader.readAsDataURL(file);
                }
              }}
            />
          </div>

          {/* ── Fila 5: Tipo de usuario (ancho completo) ── */}
          <div className="form-field-full">
            <div className="field-label">Como usaras PiendaEmpleo?</div>
            <div className="rol-selector">
              <button
                type="button"
                className={'rol-btn' + (form.rol === 'Buscador' ? ' rol-btn-active' : '')}
                onClick={() => setForm({ ...form, rol: 'Buscador' })}
                disabled={cargando}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                Busco empleo
              </button>
              <button
                type="button"
                className={'rol-btn' + (form.rol === 'Comerciante' ? ' rol-btn-active' : '')}
                onClick={() => setForm({ ...form, rol: 'Comerciante' })}
                disabled={cargando}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
                Ofrezco empleo
              </button>
            </div>
          </div>

          {/* ── Boton submit (ancho completo) ── */}
          <button type="submit" className="btn btn-primary" disabled={cargando}>
            {cargando ? (
              <span className="btn-loading">
                <span className="spinner"></span>
                Registrando...
              </span>
            ) : 'REGISTRARSE'}
          </button>
        </form>

        <div className="auth-footer">
          <p className="auth-link-text">
            Ya tienes cuenta?{' '}
            <Link to="/login" className="auth-link">
              Inicia sesion aqui
            </Link>
          </p>
          <Link to="/recuperar" className="auth-link auth-link-muted">
            Olvidaste tu contrasena?
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Register;
