import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import '../components/ModalNuevaVacante.css';
import './DashboardBuscador.css';
import { vacantesService, postulacionesService, perfilService, mensajesService, otpService, reportesService, fotoService } from '../services/api';

const DashboardBuscador = () => {
  const navigate = useNavigate();
  const usuarioRaw = localStorage.getItem('usuario');
  const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;
  const [activeTab, setActiveTab] = useState('inicio');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [disponible, setDisponible] = useState(true);
  const [categoriaActiva, setCategoriaActiva] = useState(null);
  const [vacantes, setVacantes] = useState([]);
  const [postulaciones, setPostulaciones] = useState([]);
  const [postuladas, setPostuladas] = useState(new Set());
  const [postulando, setPostulando] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [toast, setToast] = useState(null);

  // Perfil / Hoja de vida
  const [perfil, setPerfil] = useState(null);
  const [habilidades, setHabilidades] = useState([]);
  const [experiencia, setExperiencia] = useState([]);
  const [nuevaHabilidad, setNuevaHabilidad] = useState('');
  const [agregandoHabilidad, setAgregandoHabilidad] = useState(false);
  const [mostrarFormExp, setMostrarFormExp] = useState(false);
  const [formExp, setFormExp] = useState({ lugar_empresa: '', tiempo_duracion: '', nombre_referencia: '', verificado_por_nombre: '' });
  const [guardandoExp, setGuardandoExp] = useState(false);
  const [modalOtp, setModalOtp] = useState(false);
  const [otpEnviado, setOtpEnviado] = useState(false);
  const [otpCodigo, setOtpCodigo] = useState('');
  const [otpCelular, setOtpCelular] = useState('');
  const [otpDebug, setOtpDebug] = useState('');
  const [otpCargando, setOtpCargando] = useState(false);
  const [celularVerificado, setCelularVerificado] = useState(false);
  const [fotoUrl, setFotoUrl] = useState(null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const fotoInputRef = React.useRef(null);
  const [misReportesData, setMisReportesData] = useState([]);
  const [cargandoMisReportes, setCargandoMisReportes] = useState(false);
  const [modalSoporte, setModalSoporte] = useState(false);
  const [formSoporte, setFormSoporte] = useState({ asunto: '', descripcion: '', tipo: 'general' });
  const [enviandoSoporte, setEnviandoSoporte] = useState(false);
  const [mensajes, setMensajes] = useState([]);
  const [noLeidos, setNoLeidos] = useState(0);
  const [conversaciones, setConversaciones] = useState([]);
  const [chatAbierto, setChatAbierto] = useState(null);
  const [mensajesChat, setMensajesChat] = useState([]);
  const [textoMensaje, setTextoMensaje] = useState('');
  const [enviandoMensaje, setEnviandoMensaje] = useState(false);
  const chatEndRef = React.useRef(null);

  const nombreCorto = usuario?.nombre_completo?.split(' ')[0] || 'Usuario';

  // Load photo on mount
  useEffect(() => {
    perfilService.getMiPerfil()
      .then(({ data }) => { if (data.perfil?.foto_perfil) setFotoUrl(data.perfil.foto_perfil); })
      .catch(() => {});
  }, []);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [vaRes, posRes] = await Promise.all([
        vacantesService.activas(),
        postulacionesService.mis(),
      ]);
      setVacantes(vaRes.data.vacantes);
      setPostulaciones(posRes.data.postulaciones);
      setPostuladas(new Set(posRes.data.postulaciones.map((p) => p.id_vacante)));
    } catch (err) {
      console.error('Error cargando datos:', err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const cargarMensajes = () => {
    mensajesService.conversaciones()
      .then(({ data }) => setConversaciones(data.conversaciones))
      .catch((err) => console.error('Error cargando conversaciones:', err.message));
    mensajesService.noLeidos()
      .then(({ data }) => setNoLeidos(data.no_leidos))
      .catch(() => {});
  };

  const abrirChat = (conv) => {
    setChatAbierto(conv);
    mensajesService.conversacion(conv.id_otro)
      .then(({ data }) => {
        setMensajesChat(data.mensajes);
        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      })
      .catch(console.error);
  };

  const enviarRespuesta = async () => {
    if (!textoMensaje.trim() || !chatAbierto) return;
    setEnviandoMensaje(true);
    try {
      await mensajesService.enviar({ id_receptor: chatAbierto.id_otro, contenido_texto: textoMensaje });
      setTextoMensaje('');
      const { data } = await mensajesService.conversacion(chatAbierto.id_otro);
      setMensajesChat(data.mensajes);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      cargarMensajes();
    } catch (err) {
      setToast({ tipo: 'error', titulo: 'Error', mensaje: 'No se pudo enviar el mensaje.' });
    } finally {
      setEnviandoMensaje(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'mensajes') cargarMensajes();
    if (activeTab === 'mis_reportes') {
      setCargandoMisReportes(true);
      reportesService.mis()
        .then(({ data }) => setMisReportesData(data.reportes))
        .catch(console.error)
        .finally(() => setCargandoMisReportes(false));
    }
  }, [activeTab]);

  // Load profile when hoja_vida tab is active
  useEffect(() => {
    if (activeTab === 'hoja_vida' && !perfil) {
      perfilService.getMiPerfil()
        .then(({ data }) => {
          setPerfil(data.perfil);
          setHabilidades(data.habilidades);
          setExperiencia(data.experiencia);
          if (data.perfil?.foto_perfil) setFotoUrl(data.perfil.foto_perfil);
        })
        .catch((err) => console.error('Error cargando perfil:', err.message));
    }
  }, [activeTab, perfil]);

  const handleAgregarHabilidad = async (e) => {
    e.preventDefault();
    if (!nuevaHabilidad.trim()) return;
    setAgregandoHabilidad(true);
    try {
      const { data } = await perfilService.agregarHabilidad(nuevaHabilidad);
      setHabilidades((prev) => [...prev, data.habilidad]);
      setNuevaHabilidad('');
    } catch (err) {
      setToast({ tipo: 'error', titulo: 'Error', mensaje: err.response?.data?.message || 'Error al agregar habilidad.' });
    } finally {
      setAgregandoHabilidad(false);
    }
  };

  const handleEliminarHabilidad = async (id) => {
    try {
      await perfilService.eliminarHabilidad(id);
      setHabilidades((prev) => prev.filter((h) => h.id_habilidad !== id));
    } catch (err) {
      console.error('Error eliminando habilidad:', err.message);
    }
  };

  const handleAgregarExperiencia = async (e) => {
    e.preventDefault();
    if (!formExp.lugar_empresa.trim() || !formExp.tiempo_duracion.trim()) {
      setToast({ tipo: 'error', titulo: 'Campos requeridos', mensaje: 'Lugar/empresa y duración son obligatorios.' });
      return;
    }
    setGuardandoExp(true);
    try {
      const { data } = await perfilService.agregarExperiencia(formExp);
      setExperiencia((prev) => [data.experiencia, ...prev]);
      setFormExp({ lugar_empresa: '', tiempo_duracion: '', nombre_referencia: '', verificado_por_nombre: '' });
      setMostrarFormExp(false);
    } catch (err) {
      setToast({ tipo: 'error', titulo: 'Error', mensaje: err.response?.data?.message || 'Error al agregar experiencia.' });
    } finally {
      setGuardandoExp(false);
    }
  };

  const handleEliminarExperiencia = async (id) => {
    try {
      await perfilService.eliminarExperiencia(id);
      setExperiencia((prev) => prev.filter((e) => e.id_experiencia !== id));
    } catch (err) {
      console.error('Error eliminando experiencia:', err.message);
    }
  };

  const handlePostularse = async (vacante) => {
    setPostulando(vacante.id_vacante);
    try {
      const { data } = await postulacionesService.postularse(vacante.id_vacante);
      setPostuladas((prev) => new Set([...prev, vacante.id_vacante]));
      setPostulaciones((prev) => [{
        id_postulacion: data.postulacion.id_postulacion,
        estado: 'Enviado',
        fecha_postulacion: data.postulacion.fecha_postulacion,
        id_vacante: vacante.id_vacante,
        titulo_empleo: vacante.titulo_empleo,
        nombre_negocio: vacante.nombre_negocio,
        sector_zona: vacante.sector_zona,
      }, ...prev]);
      setToast({ tipo: 'exito', titulo: 'Postulacion Enviada', mensaje: data.message });
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al postularte.';
      setToast({ tipo: err.response?.status === 409 ? 'info' : 'error', titulo: 'Aviso', mensaje: msg });
    } finally {
      setPostulando(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login', { replace: true });
  };

  const categorias = [
    { key: 'panaderia', label: 'Panaderías / Cafeterías', img: '/src/img/panadero.png' },
    { key: 'ropa', label: 'Almacenes de Ropa', img: '/src/img/ropa.png' },
    { key: 'construccion', label: 'Construcción / Técnicos', img: '/src/img/construccion.png' },
    { key: 'mecanica', label: 'Mecánica y Automotriz', img: '/src/img/automotriz.png' },
    { key: 'salud', label: 'Salud y Belleza', img: '/src/img/belleza.png' },
    { key: 'mas', label: 'Más categorías', img: '/src/img/mas.png' },
  ];

  const estadoConfig = {
    'Enviado':      { color: '#6b7280', bg: '#f3f4f6', label: 'Enviado', icon: '📨' },
    'Visto':        { color: '#2563eb', bg: '#eff6ff', label: 'Perfil Visto', icon: '👁' },
    'En Selección': { color: '#008000', bg: '#f0fdf4', label: 'En Selección', icon: '⭐' },
    'Finalizado':   { color: '#15803d', bg: '#f0fdf4', label: 'Finalizado', icon: '🔒' },
  };

  const navItems = [
    {
      key: 'inicio', label: 'Inicio',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    },
    {
      key: 'postulaciones', label: 'Mis Postulaciones',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    },
    {
      key: 'hoja_vida', label: 'Mi Hoja de Vida',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    },
    {
      key: 'mensajes', label: `Mensajes${noLeidos > 0 ? ` (${noLeidos})` : ''}`,
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
    },
    {
      key: 'mis_reportes', label: 'Mis Reportes',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    },
  ];

  const activasCount = postulaciones.filter(p => p.estado !== 'Finalizado').length;
  const finalizadasCount = postulaciones.filter(p => p.estado === 'Finalizado').length;

  // ── Inicio Tab ──────────────────────────────────────────────────────
  const renderInicio = () => (
    <div>

      {/* Welcome banner — like comerciante */}
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #1e3a5f 100%)',
        borderRadius: '16px',
        padding: '24px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px',
        boxShadow: '0 4px 20px rgba(26,26,46,0.3)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', margin: '0 0 4px' }}>
            ¡Bienvenido/a, {nombreCorto}!
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#a0aec0', margin: 0 }}>
            Tu red de conexión laboral en Piendamó 🌿
          </p>
        </div>
        <div style={{
          width: '70px', height: '70px', borderRadius: '50%',
          background: '#008000', color: '#fff',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, boxShadow: '0 6px 20px rgba(0,128,0,0.4)', textAlign: 'center',
        }}>
          <span style={{ fontSize: '1.5rem', fontWeight: 800, lineHeight: 1 }}>{postulaciones.length}</span>
          <span style={{ fontSize: '0.55rem', fontWeight: 600, lineHeight: 1.2 }}>Postulaciones</span>
        </div>
      </div>

      {/* Disponibilidad banner */}
      <div className="db-disponibilidad">
        <div className="db-disp-left">
          <span className="db-disp-title">Disponible para trabajar ahora</span>
          <span className="db-disp-sub">¡Aparecerás primero en las búsquedas!</span>
        </div>
        <button
          className={'db-toggle' + (disponible ? ' db-toggle-on' : '')}
          onClick={() => setDisponible(!disponible)}
          aria-label="Cambiar disponibilidad"
        >
          <span className="db-toggle-thumb" />
        </button>
      </div>

      {/* Ubicación */}
      <div className="db-ubicacion">
        <span>📍</span>
        <span>Piendamó - {usuario?.barrio_vereda || 'Barrio Centro'} (Geolocalización activa)</span>
      </div>

      {/* Categorías */}
      <div className="db-categorias-grid">
        {categorias.map((c) => (
          <button
            key={c.key}
            className={'db-categoria-btn' + (categoriaActiva === c.key ? ' db-categoria-active' : '')}
            onClick={() => setCategoriaActiva(categoriaActiva === c.key ? null : c.key)}
          >
            <img src={c.img} alt={c.label} className="db-cat-emoji" style={{ width: '36px', height: '36px', objectFit: 'contain' }} />
            <span className="db-cat-label">{c.label}</span>
          </button>
        ))}
      </div>

      {/* Vacantes */}
      <div className="db-vacantes-section">
        {cargando ? (
          <p className="db-loading">Cargando vacantes...</p>
        ) : vacantes.length === 0 ? (
          <div className="db-empty">No hay vacantes activas en este momento.</div>
        ) : (
          vacantes.map((v) => {
            const yaPostulado = postuladas.has(v.id_vacante);
            const estaPostulando = postulando === v.id_vacante;
            return (
              <div key={v.id_vacante} className="db-vacante-card">
                <div className="db-vacante-header">
                  <h3 className="db-vacante-titulo">{v.titulo_empleo}</h3>
                  {v.es_urgente && <span className="db-urgente-badge">¡Para empezar hoy mismo!</span>}
                </div>
                <p className="db-vacante-negocio">Negocio: &nbsp;<strong>{v.nombre_negocio}</strong></p>
                <p className="db-vacante-info">Ubicación: <span className="db-info-value">A {v.sector_zona}</span></p>
                {v.es_urgente && (
                  <p className="db-vacante-info">Urgencia: <span className="db-urgencia-tag">¡Para empezar hoy mismo!</span></p>
                )}
                {v.cupos_disponibles > 1 && (
                  <p className="db-vacante-info">Cupos: <span className="db-info-value">{v.cupos_disponibles}</span></p>
                )}
                <button
                  className={'db-postular-btn' + (yaPostulado ? ' db-postular-done' : '')}
                  onClick={() => !yaPostulado && handlePostularse(v)}
                  disabled={yaPostulado || estaPostulando}
                >
                  {estaPostulando ? 'Enviando...' : yaPostulado ? '✓ Ya te postulaste' : 'POSTULARME'}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  // ── Postulaciones Tab ───────────────────────────────────────────────
  const renderPostulaciones = () => (
    <div>
      <div className="db-section-header">
        <img src="/src/img/postulaciones.png" alt="Logo" style={{ width: 32, height: 32, objectFit: 'contain' }} />
        <div>
          <h2 className="db-section-title">Mis Postulaciones</h2>
          <p className="db-section-sub">Hola, <span className="db-nombre-orange">{nombreCorto}</span></p>
        </div>
      </div>

      {/* Resumen */}
      <div className="db-resumen-row">
        <span className="db-resumen-badge db-badge-activa">{activasCount} Activas</span>
        <span className="db-resumen-badge db-badge-finalizada">{finalizadasCount} Finalizada{finalizadasCount !== 1 ? 's' : ''}</span>
        <span className="db-resumen-icon">📋</span>
      </div>

      {postulaciones.length === 0 ? (
        <div className="db-empty">Aún no te has postulado a ninguna vacante.</div>
      ) : (
        postulaciones.map((p) => {
          const cfg = estadoConfig[p.estado] || estadoConfig['Enviado'];
          return (
            <div key={p.id_postulacion} className="db-post-card">
              <div className="db-post-header">
                <div>
                  <h3 className="db-post-titulo">{p.nombre_negocio}</h3>
                  <p className="db-post-cargo">Cargo: {p.titulo_empleo}</p>
                  <p className="db-post-fecha">Fecha de aplicación: {
                    p.fecha_postulacion
                      ? new Date(p.fecha_postulacion).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })
                      : 'Reciente'
                  }</p>
                  <div className="db-post-estado-row">
                    <span>Estado:</span>
                    <span className="db-estado-tag" style={{ background: cfg.bg, color: cfg.color }}>
                      {cfg.icon} {cfg.label}
                    </span>
                    {p.estado === 'Finalizado' && (
                      <span className="db-vacante-ocupada">Vacante Ocupada</span>
                    )}
                  </div>
                </div>
                <span className="db-post-icon">{cfg.icon}</span>
              </div>
              {p.estado === 'En Selección' && (
                <button className="db-whatsapp-btn">📱 Escribir al WhatsApp</button>
              )}
              <button
                onClick={async () => {
                  if (!window.confirm('¿Seguro que deseas retirar esta postulación?')) return;
                  try {
                    await postulacionesService.eliminar(p.id_postulacion);
                    setPostulaciones(prev => prev.filter(x => x.id_postulacion !== p.id_postulacion));
                    setPostuladas(prev => { const s = new Set(prev); s.delete(p.id_vacante); return s; });
                    setToast({ tipo: 'exito', titulo: 'Postulación retirada', mensaje: 'Tu postulación fue eliminada.' });
                  } catch (err) {
                    setToast({ tipo: 'error', titulo: 'Error', mensaje: 'No se pudo eliminar la postulación.' });
                  }
                }}
                style={{ marginTop: '8px', width: '100%', padding: '8px', background: 'transparent', border: '1.5px solid #dc2626', borderRadius: '8px', color: '#dc2626', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
              >
                🗑 Retirar Postulación
              </button>
            </div>
          );
        })
      )}
    </div>
  );

  // ── Hoja de Vida Tab ────────────────────────────────────────────────
  const renderHojaVida = () => (
    <div>
      <div className="db-section-header">
        <img src="/src/img/hoja_de_vida.png" alt="Logo" style={{ width: 32, height: 32, objectFit: 'contain' }} />
        <div>
          <h2 className="db-section-title">Mi Perfil / Hoja de Vida</h2>
        </div>
      </div>

      {/* Perfil de Identidad */}
      <div className="db-card">
        <h3 className="db-card-title">Perfil de Identidad</h3>
        {/* Photo upload */}
        <div style={{ display:'flex', alignItems:'center', gap:'14px', marginBottom:'16px' }}>
          <div
            onClick={() => fotoInputRef.current?.click()}
            style={{ width:'72px', height:'72px', borderRadius:'50%', overflow:'hidden', cursor:'pointer', border:'2px solid #e5e7eb', flexShrink:0, background:'#f9fafb', display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}
          >
            {fotoUrl ? (
              <img src={fotoUrl} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
            ) : (
              <div style={{ width:'100%', height:'100%', background:'#008000', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.6rem', fontWeight:800, color:'#fff' }}>
                {(usuario?.nombre_completo?.[0] || 'U').toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <button type="button" onClick={() => fotoInputRef.current?.click()}
              disabled={subiendoFoto}
              style={{ padding:'6px 12px', background:'transparent', border:'1.5px solid #008000', borderRadius:'8px', color:'#008000', fontSize:'0.78rem', fontWeight:600, cursor:'pointer', fontFamily:'Inter,sans-serif', marginRight:'6px' }}>
              {subiendoFoto ? 'Subiendo...' : '📷 ' + (fotoUrl ? 'Cambiar' : 'Agregar foto')}
            </button>
            {fotoUrl && (
              <button type="button" onClick={async () => {
                try { await fotoService.eliminar(); setFotoUrl(null); } catch {}
              }} style={{ padding:'6px 10px', background:'transparent', border:'1.5px solid #dc2626', borderRadius:'8px', color:'#dc2626', fontSize:'0.78rem', cursor:'pointer', fontFamily:'Inter,sans-serif' }}>✕</button>
            )}
            <p style={{ fontSize:'0.68rem', color:'#9ca3af', margin:'4px 0 0' }}>JPG, PNG o WEBP · Máx. 5MB</p>
          </div>
          <input ref={fotoInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" style={{ display:'none' }}
            onChange={async (e) => {
              const file = e.target.files[0];
              if (!file) return;
              setSubiendoFoto(true);
              try {
                const fd = new FormData();
                fd.append('foto', file);
                const { data } = await fotoService.subir(fd);
                setFotoUrl(data.foto_perfil);
              } catch (err) {
                setToast({ tipo:'error', titulo:'Error', mensaje:'No se pudo subir la foto.' });
              } finally { setSubiendoFoto(false); e.target.value = ''; }
            }}
          />
        </div>
        <div className="db-perfil-row">
          <div className="db-perfil-avatar" style={{ display: fotoUrl ? 'none' : undefined }}>{(usuario?.nombre_completo?.[0] || 'U').toUpperCase()}</div>
          <div className="db-perfil-info">
            <p><strong>Nombre:</strong> {perfil?.nombre_completo || usuario?.nombre_completo || '-'}</p>
            <p><strong>Celular:</strong> {perfil?.celular ? `+57 ${perfil.celular}` : usuario?.celular ? `+57 ${usuario.celular}` : '-'}</p>
            {perfil?.barrio_vereda && <p><strong>Barrio/Vereda:</strong> {perfil.barrio_vereda}</p>}
            {perfil?.direccion_residencia && <p><strong>Dirección:</strong> {perfil.direccion_residencia}</p>}
            {perfil?.correo_electronico && <p><strong>Correo:</strong> {perfil.correo_electronico}</p>}
          </div>
        </div>
        {celularVerificado ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
            <span style={{ fontSize: '1.2rem' }}>✅</span>
            <span style={{ color: '#008000', fontWeight: 700, fontSize: '0.85rem' }}>Número verificado</span>
          </div>
        ) : (
          <button className="db-verificar-btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => setModalOtp(true)}>
            <img src="/src/img/telefono.png" alt="Teléfono" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
            Verificar Número de Celular
          </button>
        )}
      </div>

      {/* Mapa de Competencias */}
      <div className="db-card">
        <div className="db-card-header-row">
          <div>
            <h3 className="db-card-title">Mapa de Competencias</h3>
            <p className="db-card-sub">Habilidades Prácticas</p>
          </div>
        </div>

        {/* Tags de habilidades */}
        {habilidades.length > 0 && (
          <div className="db-tags-container">
            {habilidades.map((h) => (
              <span key={h.id_habilidad} className="db-habilidad-tag">
                {h.nombre_habilidad}
                <button
                  className="db-tag-remove"
                  onClick={() => handleEliminarHabilidad(h.id_habilidad)}
                  title="Eliminar habilidad"
                >×</button>
              </span>
            ))}
          </div>
        )}

        {/* Agregar habilidad */}
        <form className="db-add-form" onSubmit={handleAgregarHabilidad}>
          <input
            type="text"
            className="db-add-input"
            placeholder="Ej: Mecánica, Panadería, Electricidad..."
            value={nuevaHabilidad}
            onChange={(e) => setNuevaHabilidad(e.target.value)}
            disabled={agregandoHabilidad}
            maxLength={100}
          />
          <button type="submit" className="db-add-btn" disabled={agregandoHabilidad || !nuevaHabilidad.trim()}>
            {agregandoHabilidad ? '...' : '+ Agregar'}
          </button>
        </form>
      </div>

      {/* Historial de Experiencia */}
      <div className="db-card">
        <div className="db-card-header-row">
          <div>
            <h3 className="db-card-title">Historial de Experiencia</h3>
            <p className="db-card-sub">(Validación Local)</p>
          </div>
          <button className="db-add-exp-btn" onClick={() => setMostrarFormExp(!mostrarFormExp)}>
            {mostrarFormExp ? '✕ Cancelar' : '+ Agregar'}
          </button>
        </div>

        {/* Formulario experiencia */}
        {mostrarFormExp && (
          <form className="db-exp-form" onSubmit={handleAgregarExperiencia}>
            <div className="db-exp-row">
              <div className="db-exp-field">
                <label className="db-exp-label">Lugar / Empresa *</label>
                <input
                  type="text"
                  className="db-exp-input"
                  placeholder="Ej: Taller El Rayo"
                  value={formExp.lugar_empresa}
                  onChange={(e) => setFormExp({ ...formExp, lugar_empresa: e.target.value })}
                  maxLength={150}
                />
              </div>
              <div className="db-exp-field">
                <label className="db-exp-label">Tiempo / Duración *</label>
                <input
                  type="text"
                  className="db-exp-input"
                  placeholder="Ej: 6 meses, 1 año"
                  value={formExp.tiempo_duracion}
                  onChange={(e) => setFormExp({ ...formExp, tiempo_duracion: e.target.value })}
                  maxLength={50}
                />
              </div>
            </div>
            <div className="db-exp-row">
              <div className="db-exp-field">
                <label className="db-exp-label">Nombre de Referencia</label>
                <input
                  type="text"
                  className="db-exp-input"
                  placeholder="Ej: Carlos (opcional)"
                  value={formExp.nombre_referencia}
                  onChange={(e) => setFormExp({ ...formExp, nombre_referencia: e.target.value })}
                  maxLength={150}
                />
              </div>
              <div className="db-exp-field">
                <label className="db-exp-label">Verificado por</label>
                <input
                  type="text"
                  className="db-exp-input"
                  placeholder="Nombre verificador (opcional)"
                  value={formExp.verificado_por_nombre}
                  onChange={(e) => setFormExp({ ...formExp, verificado_por_nombre: e.target.value })}
                  maxLength={150}
                />
              </div>
            </div>
            <button type="submit" className="db-exp-submit" disabled={guardandoExp}>
              {guardandoExp ? 'Guardando...' : 'Guardar Experiencia'}
            </button>
          </form>
        )}

        {/* Lista experiencias */}
        {experiencia.length === 0 && !mostrarFormExp ? (
          <div className="db-competencias-empty">
            <p>Aun no has agregado experiencia laboral.</p>
            <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '4px' }}>Haz clic en "+ Agregar" para comenzar.</p>
          </div>
        ) : (
          <div className="db-exp-list">
            {experiencia.map((exp) => (
              <div key={exp.id_experiencia} className="db-exp-card">
                <div className="db-exp-card-body">
                  <p className="db-exp-empresa">{exp.lugar_empresa}</p>
                  <p className="db-exp-duracion">⏱ {exp.tiempo_duracion}</p>
                  {exp.nombre_referencia && (
                    <p className="db-exp-ref">Referencia: {exp.nombre_referencia}</p>
                  )}
                  {exp.verificado_por_nombre && (
                    <p className="db-exp-ref">Verificado por: {exp.verificado_por_nombre}</p>
                  )}
                </div>
                <button
                  className="db-exp-delete"
                  onClick={() => handleEliminarExperiencia(exp.id_experiencia)}
                  title="Eliminar experiencia"
                >🗑</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Nivel de Disponibilidad */}
      <div className="db-card">
        <h3 className="db-card-title">Nivel de Disponibilidad</h3>
        <div className="db-disponibilidad" style={{ marginBottom: 0 }}>
          <div className="db-disp-left">
            <span className="db-disp-title">Disponibilidad Inmediata</span>
            <span className="db-disp-sub">"Puedo empezar hoy"</span>
          </div>
          <button
            className={'db-toggle' + (disponible ? ' db-toggle-on' : '')}
            onClick={() => setDisponible(!disponible)}
            aria-label="Cambiar disponibilidad"
          >
            <span className="db-toggle-thumb" />
          </button>
        </div>
      </div>
    </div>
  );

  // ── Mensajes Tab — Chat UI ──────────────────────────────────────────
  const renderMensajes = () => (
    <div style={{ display: 'flex', height: 'calc(100vh - 130px)', borderRadius: '14px', overflow: 'hidden', background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' }}>

      {/* LEFT: Conversation list */}
      <div style={{ width: chatAbierto ? '280px' : '100%', minWidth: chatAbierto ? '280px' : 'unset', borderRight: chatAbierto ? '1px solid #e5e7eb' : 'none', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#1a1a2e', margin: 0 }}>Mensajes</h2>
          <button style={{ fontSize: '0.75rem', color: '#008000', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }} onClick={cargarMensajes}>↻</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {conversaciones.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: '#9ca3af' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>💬</div>
              <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>Sin mensajes aún</p>
              <p style={{ fontSize: '0.75rem', marginTop: '4px' }}>Cuando un comerciante te invite, aparecerá aquí</p>
            </div>
          ) : (
            conversaciones.map((conv) => (
              <button
                key={conv.id_otro}
                onClick={() => abrirChat(conv)}
                style={{
                  width: '100%', padding: '12px 16px', background: chatAbierto?.id_otro === conv.id_otro ? '#f0fdf4' : 'transparent',
                  border: 'none', borderBottom: '1px solid #f9fafb', cursor: 'pointer', textAlign: 'left',
                  borderLeft: chatAbierto?.id_otro === conv.id_otro ? '3px solid #008000' : '3px solid transparent',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#008000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, flexShrink: 0 }}>
                    {conv.nombre_otro?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1a1a2e' }}>{conv.nombre_otro?.split(' ').slice(0,2).join(' ')}</span>
                      {parseInt(conv.no_leidos) > 0 && (
                        <span style={{ background: '#008000', color: '#fff', fontSize: '0.6rem', fontWeight: 700, padding: '1px 6px', borderRadius: '20px' }}>{conv.no_leidos}</span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.7rem', color: '#9ca3af', margin: '2px 0 0', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: '160px' }}>
                      {conv.ultimo_mensaje}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* RIGHT: Chat window */}
      {chatAbierto && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '10px', background: '#fff' }}>
            <button onClick={() => setChatAbierto(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: '1.1rem', padding: '2px 6px' }}>←</button>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#008000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700 }}>
              {chatAbierto.nombre_otro?.[0]?.toUpperCase()}
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1a1a2e' }}>{chatAbierto.nombre_otro}</span>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {mensajesChat.map((m) => {
              const esMio = m.id_emisor === usuario?.id_usuario;
              return (
                <div key={m.id_mensaje} style={{ display: 'flex', justifyContent: esMio ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '70%', padding: '10px 14px',
                    borderRadius: esMio ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: esMio ? '#008000' : '#f3f4f6', color: esMio ? '#fff' : '#1a1a2e',
                    fontSize: '0.85rem', lineHeight: 1.5,
                  }}>
                    <p style={{ margin: '0 0 4px' }}>{m.contenido_texto}</p>
                    <p style={{ margin: 0, fontSize: '0.65rem', opacity: 0.7, textAlign: 'right' }}>
                      {new Date(m.fecha_envio).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>
          <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '10px', background: '#fff' }}>
            <input
              type="text"
              value={textoMensaje}
              onChange={(e) => setTextoMensaje(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && enviarRespuesta()}
              placeholder="Escribe un mensaje..."
              style={{ flex: 1, padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '24px', fontSize: '0.85rem', fontFamily: 'Inter, sans-serif', outline: 'none' }}
              disabled={enviandoMensaje}
            />
            <button
              onClick={enviarRespuesta}
              disabled={!textoMensaje.trim() || enviandoMensaje}
              style={{
                width: '40px', height: '40px', borderRadius: '50%', background: textoMensaje.trim() ? '#008000' : '#e5e7eb',
                border: 'none', color: '#fff', cursor: textoMensaje.trim() ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // ── Mis Reportes Tab ───────────────────────────────────────────────
  const renderMisReportes = () => {
    const est = {
      pendiente:   { bg:'#fef3c7', color:'#d97706', label:'⏳ Pendiente' },
      en_revision: { bg:'#eff6ff', color:'#2563eb', label:'🔍 En revisión' },
      resuelto:    { bg:'#f0fdf4', color:'#008000', label:'✅ Resuelto' },
    };
    return (
      <div>
        <div className="db-section-header">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#008000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <div>
            <h2 className="db-section-title">Mis Reportes de Soporte</h2>
            <p className="db-section-sub">Estado de tus solicitudes al equipo de PiendaEmpleo</p>
          </div>
        </div>
        <button style={{ fontSize:'0.8rem', color:'#008000', background:'none', border:'none', cursor:'pointer', marginBottom:'14px', padding:0 }}
          onClick={() => { setCargandoMisReportes(true); reportesService.mis().then(({data})=>setMisReportesData(data.reportes)).catch(console.error).finally(()=>setCargandoMisReportes(false)); }}>
          ↻ Actualizar
        </button>
        {cargandoMisReportes ? (
          <p style={{ color:'#9ca3af', fontSize:'0.85rem' }}>Cargando reportes...</p>
        ) : misReportesData.length === 0 ? (
          <div className="db-empty">
            <div style={{ fontSize:'2rem', marginBottom:'8px' }}>📋</div>
            <p style={{ fontWeight:600 }}>No tienes reportes aún</p>
            <p style={{ fontSize:'0.8rem', marginTop:'4px', color:'#9ca3af' }}>Usa el botón ❓ para enviar un reporte al equipo de soporte.</p>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
            {misReportesData.map(r => {
              const cfg = est[r.estado] || est.pendiente;
              return (
                <div key={r.id_reporte} className="db-card" style={{ padding:'16px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'8px' }}>
                    <div>
                      <p style={{ fontWeight:700, fontSize:'0.9rem', color:'#1a1a2e', margin:'0 0 2px' }}>{r.asunto}</p>
                      <span style={{ background:'#f3f4f6', color:'#6b7280', fontSize:'0.7rem', padding:'2px 8px', borderRadius:'20px' }}>{r.tipo}</span>
                    </div>
                    <span style={{ background:cfg.bg, color:cfg.color, fontSize:'0.75rem', fontWeight:700, padding:'4px 10px', borderRadius:'20px', whiteSpace:'nowrap', flexShrink:0 }}>{cfg.label}</span>
                  </div>
                  <p style={{ fontSize:'0.82rem', color:'#374151', margin:'0 0 8px', lineHeight:1.6 }}>{r.descripcion}</p>
                  {r.respuesta && (
                    <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:'8px', padding:'10px 12px', marginBottom:'8px' }}>
                      <p style={{ fontSize:'0.75rem', fontWeight:700, color:'#008000', margin:'0 0 4px' }}>💬 Respuesta del equipo:</p>
                      <p style={{ fontSize:'0.82rem', color:'#374151', margin:0, lineHeight:1.6 }}>{r.respuesta}</p>
                    </div>
                  )}
                  <p style={{ fontSize:'0.7rem', color:'#9ca3af', margin:0 }}>Enviado: {new Date(r.creado_en).toLocaleString('es-CO')}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'inicio': return renderInicio();
      case 'postulaciones': return renderPostulaciones();
      case 'hoja_vida': return renderHojaVida();
      case 'mensajes': return renderMensajes();
      case 'mis_reportes': return renderMisReportes();
      default: return renderInicio();
    }
  };

  return (
    <div className="db-wrapper">
      {/* Header — white, same as comerciante */}
      <header className="db-header">
        {/* Left: logo + brand + hamburger */}
        <div className="db-header-left">
          <img src="/src/img/logo.png" alt="Logo" className="db-logo" />
          <span className="db-app-name">PiendaEmpleo</span>
          <button className="db-header-menu-btn" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} title="Toggle menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Center: greeting */}
        <div className="db-header-center">
          <p className="db-header-page-title">Panel del Solicitante</p>
          <p className="db-header-page-sub">Busca empleos cerca de ti en Piendamó</p>
        </div>

        {/* Right: avatar + name + email */}
        <div className="db-header-right">
          <div className="db-user-avatar" style={{ overflow:'hidden', padding:0 }}>
            {fotoUrl
              ? <img src={fotoUrl} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
              : (usuario?.nombre_completo || 'U').split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase()}
          </div>
          <div className="db-user-info">
            <span className="db-user-name">{usuario?.nombre_completo || 'Usuario'}</span>
            <span className="db-user-sub">{usuario?.correo_electronico || usuario?.celular || ''}</span>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="db-body">
        {/* Sidebar — always visible; collapsed = 52px */}
        <aside className={'db-sidebar' + (sidebarCollapsed ? ' db-sidebar-collapsed' : '')}>
          <div className="db-sidebar-divider" />
          {navItems.map((item) => (
            <button
              key={item.key}
              className={'db-sidebar-item' + (activeTab === item.key ? ' db-sidebar-active' : '')}
              onClick={() => setActiveTab(item.key)}
              title={sidebarCollapsed ? item.label : ''}
            >
              {item.icon}
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          <button
            onClick={handleLogout}
            title={sidebarCollapsed ? 'Cerrar Sesión' : ''}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 20px', color: '#6b7280', background: 'transparent', border: 'none', fontFamily: 'Inter,sans-serif', fontSize: '0.875rem', fontWeight: 500, width: '100%', cursor: 'pointer', transition: 'color 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#dc2626'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {!sidebarCollapsed && <span>Cerrar Sesión</span>}
          </button>
        </aside>

        {/* Main */}
        <main className="db-main">
          {renderContent()}
          <div style={{ height: '80px' }} />
        </main>
      </div>

      {/* Toast */}
      {toast && (
        <div className="toast-overlay" onClick={() => setToast(null)}>
          <div className="toast-card" onClick={(e) => e.stopPropagation()}>
            <div className={'toast-icon ' + (toast.tipo === 'exito' ? 'toast-icon-success' : 'toast-icon-error')}>
              {toast.tipo === 'exito' ? '✅' : toast.tipo === 'info' ? 'ℹ️' : '❌'}
            </div>
            <h3 className="toast-title">{toast.titulo}</h3>
            <p className="toast-msg">{toast.mensaje}</p>
            <button className={'toast-btn ' + (toast.tipo === 'exito' ? 'toast-btn-success' : 'toast-btn-error')} onClick={() => setToast(null)}>
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* ── OTP Verification Modal ── */}
      {modalOtp && (
        <div className="mp-overlay" onClick={() => { setModalOtp(false); setOtpEnviado(false); setOtpCodigo(''); setOtpDebug(''); }}>
          <div className="mp-card" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
            <div className="mp-header">
              <div>
                <h2 className="mp-title">Verificar Número</h2>
                <p style={{ fontSize: '0.78rem', color: '#6b7280', margin: '4px 0 0' }}>
                  Te enviaremos un código por <strong>WhatsApp</strong>
                </p>
              </div>
              <button className="mp-close" onClick={() => { setModalOtp(false); setOtpEnviado(false); setOtpCodigo(''); }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="mp-body">
              {!otpEnviado ? (
                <>
                  <div style={{ background: '#f0fdf4', borderRadius: '12px', padding: '16px', marginBottom: '16px', border: '1px solid #bbf7d0' }}>
                    <p style={{ fontSize: '0.85rem', color: '#374151', margin: 0, lineHeight: 1.6, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <img src="/src/img/whatsapp.png" alt="WhatsApp" style={{ width: '18px', height: '18px', objectFit: 'contain', flexShrink: 0 }} />
                      Se enviará el código al número:<br />
                      <strong style={{ color: '#1a1a2e' }}>+57 {usuario?.celular || '---'}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      // MOCK: generate code locally, no backend needed
                      const mockCode = Math.floor(100000 + Math.random() * 900000).toString();
                      setOtpEnviado(true);
                      setOtpCelular(`${(usuario?.celular || '---').slice(0,3)}****${(usuario?.celular || '---').slice(-2)}`);
                      setOtpDebug(mockCode);
                      setOtpCodigo(mockCode);
                    }}
                    style={{ width: '100%', padding: '12px', background: '#008000', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  >
                    <img src="/src/img/whatsapp.png" alt="WhatsApp" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                    Enviar código por WhatsApp
                  </button>
                </>
              ) : (
                <>
                  <p style={{ fontSize: '0.85rem', color: '#374151', marginBottom: '16px', lineHeight: 1.6 }}>
                    Ingresa el código de 6 dígitos enviado al <strong>{otpCelular}</strong>
                  </p>

                  {otpDebug && (
                    <div style={{ background: '#fef9c3', border: '1px solid #fde047', borderRadius: '8px', padding: '10px 14px', marginBottom: '14px', fontSize: '0.8rem', color: '#854d0e' }}>
                      🔧 <strong>Modo desarrollo:</strong> Tu código es <strong style={{ fontSize: '1.1rem', letterSpacing: '0.15em' }}>{otpDebug}</strong>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="000000"
                      value={otpCodigo}
                      onChange={(e) => setOtpCodigo(e.target.value.replace(/\D/g, ''))}
                      style={{ flex: 1, padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '1.2rem', fontWeight: 700, letterSpacing: '0.3em', textAlign: 'center', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                    />
                  </div>

                  <button
                    onClick={() => {
                      // MOCK: verify locally
                      if (otpCodigo === otpDebug) {
                        setCelularVerificado(true);
                        setModalOtp(false);
                        setOtpEnviado(false);
                        setOtpCodigo('');
                        setOtpDebug('');
                        setToast({ tipo: 'exito', titulo: '¡Verificado!', mensaje: '¡Número verificado exitosamente! ✅' });
                      } else {
                        setToast({ tipo: 'error', titulo: 'Código incorrecto', mensaje: 'El código no coincide. Intenta de nuevo.' });
                      }
                    }}
                    disabled={otpCodigo.length !== 6}
                    style={{ width: '100%', padding: '12px', background: otpCodigo.length === 6 ? '#008000' : '#e5e7eb', color: otpCodigo.length === 6 ? '#fff' : '#9ca3af', border: 'none', borderRadius: '10px', fontSize: '0.9rem', fontWeight: 700, cursor: otpCodigo.length === 6 ? 'pointer' : 'default', fontFamily: 'Inter, sans-serif', marginBottom: '10px' }}
                  >
                    ✅ Verificar código
                  </button>

                  <button
                    onClick={() => { setOtpEnviado(false); setOtpCodigo(''); setOtpDebug(''); }}
                    style={{ width: '100%', padding: '8px', background: 'transparent', border: 'none', color: '#008000', fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
                  >
                    ↺ Reenviar código
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Soporte FAB ── */}
      <button
        title="Soporte / Reportar problema"
        onClick={() => setModalSoporte(true)}
        style={{ position:'fixed', bottom:'80px', right:'20px', width:'52px', height:'52px', borderRadius:'50%', background:'#008000', border:'none', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'0 4px 16px rgba(0,128,0,0.4)', zIndex:89 }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      </button>

      {/* ── Soporte Modal ── */}
      {modalSoporte && (
        <div className="mp-overlay" onClick={() => setModalSoporte(false)}>
          <div className="mp-card" style={{ maxWidth:'420px' }} onClick={e=>e.stopPropagation()}>
            <div className="mp-header">
              <div><h2 className="mp-title">Soporte / Reportar</h2><p style={{fontSize:'0.78rem',color:'#6b7280',margin:'4px 0 0'}}>Envía un mensaje al equipo de PiendaEmpleo</p></div>
              <button className="mp-close" onClick={() => setModalSoporte(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="mp-body">
              <div style={{marginBottom:'12px'}}>
                <label style={{fontSize:'0.82rem',fontWeight:600,color:'#374151',display:'block',marginBottom:'6px'}}>Tipo de reporte</label>
                <select value={formSoporte.tipo} onChange={e=>setFormSoporte(p=>({...p,tipo:e.target.value}))} style={{width:'100%',padding:'9px 12px',border:'1.5px solid #e5e7eb',borderRadius:'10px',fontSize:'0.85rem',fontFamily:'Inter,sans-serif',outline:'none',background:'#f9fafb'}}>
                  <option value="general">💬 Consulta general</option>
                  <option value="bug">🐛 Error o problema técnico</option>
                  <option value="queja">😞 Queja</option>
                  <option value="sugerencia">💡 Sugerencia</option>
                </select>
              </div>
              <div style={{marginBottom:'12px'}}>
                <label style={{fontSize:'0.82rem',fontWeight:600,color:'#374151',display:'block',marginBottom:'6px'}}>Asunto *</label>
                <input type="text" placeholder="Ej: No puedo ver las vacantes" value={formSoporte.asunto} onChange={e=>setFormSoporte(p=>({...p,asunto:e.target.value}))} style={{width:'100%',padding:'10px 14px',border:'1.5px solid #e5e7eb',borderRadius:'10px',fontSize:'0.85rem',fontFamily:'Inter,sans-serif',outline:'none'}} />
              </div>
              <div style={{marginBottom:'16px'}}>
                <label style={{fontSize:'0.82rem',fontWeight:600,color:'#374151',display:'block',marginBottom:'6px'}}>Descripción *</label>
                <textarea rows={4} placeholder="Describe tu problema o consulta..." value={formSoporte.descripcion} onChange={e=>setFormSoporte(p=>({...p,descripcion:e.target.value}))} style={{width:'100%',padding:'10px 14px',border:'1.5px solid #e5e7eb',borderRadius:'10px',fontSize:'0.85rem',fontFamily:'Inter,sans-serif',outline:'none',resize:'vertical'}} />
              </div>
              <button onClick={async()=>{
                if(!formSoporte.asunto.trim()||!formSoporte.descripcion.trim()){setToast({tipo:'error',titulo:'Campos requeridos',mensaje:'Completa asunto y descripción.'});return;}
                setEnviandoSoporte(true);
                try{await reportesService.enviar(formSoporte);setModalSoporte(false);setFormSoporte({asunto:'',descripcion:'',tipo:'general'});setToast({tipo:'exito',titulo:'Reporte enviado',mensaje:'El equipo de PiendaEmpleo lo revisará pronto. 🙏'});}
                catch(err){setToast({tipo:'error',titulo:'Error',mensaje:err.response?.data?.message||'No se pudo enviar.'});}
                finally{setEnviandoSoporte(false);}
              }} disabled={enviandoSoporte} style={{width:'100%',padding:'12px',background:'#008000',color:'#fff',border:'none',borderRadius:'10px',fontSize:'0.9rem',fontWeight:700,cursor:'pointer',fontFamily:'Inter,sans-serif',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}}>
                {enviandoSoporte?'Enviando...':<><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>Enviar reporte</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Nav mobile */}
      <nav className="db-bottom-nav">
        {navItems.map((item) => (
          <button
            key={item.key}
            className={'db-nav-item' + (activeTab === item.key ? ' db-nav-active' : '')}
            onClick={() => setActiveTab(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default DashboardBuscador;
