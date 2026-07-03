import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './DashboardComerciante.css';
import ModalNuevaVacante from '../components/ModalNuevaVacante';
import ModalPostulados from '../components/ModalPostulados';
import '../components/ModalNuevaVacante.css';
import '../components/ModalPostulados.css';
import { vacantesService, perfilService, mensajesService, postulacionesService, negocioService, reportesService, fotoService } from '../services/api';

const DashboardComerciante = () => {
  const navigate = useNavigate();
  const usuarioRaw = localStorage.getItem('usuario');
  const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;
  const [activeTab, setActiveTab] = useState('inicio');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [vacantePostulados, setVacantePostulados] = useState(null);
  const [toast, setToast] = useState(null);
  const [vacantes, setVacantes] = useState([]);
  const [stats, setStats] = useState({ vacantesActivas: 0, postuladosNuevos: 0 });
  const [vacantesState, setVacantesState] = useState({});
  const [cargandoVacantes, setCargandoVacantes] = useState(true);
  const [candidatos, setCandidatos] = useState([]);
  const [perfilCandidato, setPerfilCandidato] = useState(null);
  const [invitarCandidato, setInvitarCandidato] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [enviandoMensaje, setEnviandoMensaje] = useState(false);
  const [noLeidos, setNoLeidos] = useState(0);
  const [conversaciones, setConversaciones] = useState([]);
  const [chatAbierto, setChatAbierto] = useState(null); // { id_otro, nombre_otro }
  const [mensajesChat, setMensajesChat] = useState([]);
  const [textoMensaje, setTextoMensaje] = useState('');
  const chatEndRef = React.useRef(null);
  const [misCandidatos, setMisCandidatos] = useState([]);
  const [cargandoCandidatos, setCargandoCandidatos] = useState(false);
  const [perfilCandidatoTab, setPerfilCandidatoTab] = useState(null);
  const [miNegocio, setMiNegocio] = useState(null);
  const [formNegocio, setFormNegocio] = useState({
    nombre_negocio: '', descripcion: '', sector_principal: '',
    direccion: '', barrio_zona: '', celular_negocio: '', sitio_web: '',
  });
  const [guardandoNegocio, setGuardandoNegocio] = useState(false);
  const [editandoNegocio, setEditandoNegocio] = useState(false);
  const [fotoUrl, setFotoUrl] = useState(null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const fotoInputRef = React.useRef(null);
  const [misReportes, setMisReportes] = useState([]);
  const [cargandoReportes, setCargandoReportes] = useState(false);
  const [modalSoporte, setModalSoporte] = useState(false);
  const [formSoporte, setFormSoporte] = useState({ asunto: '', descripcion: '', tipo: 'general' });
  const [enviandoSoporte, setEnviandoSoporte] = useState(false);

  // Load photo on mount
  useEffect(() => {
    perfilService.getMiPerfil()
      .then(({ data }) => { if (data.perfil?.foto_perfil) setFotoUrl(data.perfil.foto_perfil); })
      .catch(() => {});
  }, []);

  const cargarVacantes = useCallback(async () => {
    setCargandoVacantes(true);
    try {
      const { data } = await vacantesService.misVacantes();
      setVacantes(data.vacantes);
      setStats(data.stats);
      const estadoMap = data.vacantes.reduce((acc, v) => ({ ...acc, [v.id_vacante]: v.activa }), {});
      setVacantesState(estadoMap);
    } catch (err) {
      console.error('Error cargando vacantes:', err.message);
    } finally {
      setCargandoVacantes(false);
    }
  }, []);

  useEffect(() => { cargarVacantes(); }, [cargarVacantes]);

  useEffect(() => {
    perfilService.getCandidatos()
      .then(({ data }) => setCandidatos(data.candidatos))
      .catch((err) => console.error('Error cargando candidatos:', err.message));
  }, []);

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
    if (activeTab === 'negocio' && !miNegocio) {
      // Load photo too
      perfilService.getMiPerfil()
        .then(({ data }) => { if (data.perfil?.foto_perfil) setFotoUrl(data.perfil.foto_perfil); })
        .catch(() => {});
      negocioService.get()
        .then(({ data }) => {
          if (data.negocio) {
            setMiNegocio(data.negocio);
            setFormNegocio({
              nombre_negocio: data.negocio.nombre_negocio || '',
              descripcion: data.negocio.descripcion || '',
              sector_principal: data.negocio.sector_principal || '',
              direccion: data.negocio.direccion || '',
              barrio_zona: data.negocio.barrio_zona || '',
              celular_negocio: data.negocio.celular_negocio || '',
              sitio_web: data.negocio.sitio_web || '',
            });
          } else {
            setEditandoNegocio(true);
          }
        })
        .catch((err) => console.error('Error cargando negocio:', err.message));
    }
    if (activeTab === 'reportes') {
      setCargandoReportes(true);
      reportesService.mis()
        .then(({ data }) => setMisReportes(data.reportes))
        .catch(console.error)
        .finally(() => setCargandoReportes(false));
    }
    if (activeTab === 'candidatos' && misCandidatos.length === 0) {
      setCargandoCandidatos(true);
      postulacionesService.misCandidatos()
        .then(({ data }) => setMisCandidatos(data.candidatos))
        .catch((err) => console.error('Error cargando candidatos:', err.message))
        .finally(() => setCargandoCandidatos(false));
    }
  }, [activeTab]);

  const handleVerPerfil = async (c) => {
    setPerfilCandidato({ loading: true, candidato: c, data: null });
    try {
      const { data } = await perfilService.getPerfilUsuario(c.id_usuario);
      setPerfilCandidato({ loading: false, candidato: c, data });
    } catch (err) {
      setPerfilCandidato(null);
      setToast({ tipo: 'error', titulo: 'Error', mensaje: 'No se pudo cargar el perfil.' });
    }
  };

  const handleInvitar = (c) => {
    setInvitarCandidato(c);
  };

  const handleEnviarInvitacion = async (vacante) => {
    if (!invitarCandidato?.id_usuario) return;
    setEnviandoMensaje(true);
    const nombre = invitarCandidato.nombre_completo.split(' ')[0];
    const texto = `¡Hola ${nombre}! Te invito a postularte a la vacante "${vacante.titulo_empleo}" en ${vacante.nombre_negocio} (${vacante.sector_zona}). ¡Ingresa a PiendaEmpleo para aplicar! Saludos, ${usuario?.nombre_completo?.split(' ')[0]}.`;
    try {
      await mensajesService.enviar({
        id_receptor: invitarCandidato.id_usuario,
        contenido_texto: texto,
        tipo_accion_rapida: 'INVITACION_VACANTE',
        es_accion_inteligente: true,
      });
      setInvitarCandidato(null);
      setToast({
        tipo: 'exito',
        titulo: 'Invitación enviada',
        mensaje: `Se envió una invitación a ${nombre} para la vacante "${vacante.titulo_empleo}". Aparece en la sección Mensajes.`,
      });
      cargarMensajes();
    } catch (err) {
      setToast({ tipo: 'error', titulo: 'Error', mensaje: 'No se pudo enviar la invitación.' });
    } finally {
      setEnviandoMensaje(false);
    }
  };

  const handleVacanteExito = (vacante) => {
    setMostrarModal(false);
    cargarVacantes();
    setToast({
      tipo: 'exito',
      titulo: 'Vacante Publicada',
      mensaje: `"${vacante.titulo_empleo}" en ${vacante.sector_zona} fue publicada exitosamente.`,
    });
  };

  const handleVacanteError = (mensaje) => {
    setMostrarModal(false);
    setToast({
      tipo: 'error',
      titulo: 'Error al Publicar',
      mensaje: mensaje,
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login', { replace: true });
  };


  const toggleVacante = async (id) => {
    try {
      const { data } = await vacantesService.toggle(id);
      setVacantesState((prev) => ({ ...prev, [id]: data.vacante.activa }));
      setStats((prev) => ({
        ...prev,
        vacantesActivas: data.vacante.activa
          ? prev.vacantesActivas + 1
          : prev.vacantesActivas - 1,
      }));
    } catch (err) {
      console.error('Error toggling vacante:', err.message);
    }
  };

  const nombreCorto = usuario?.nombre_completo?.split(' ')[0] || 'Usuario';
  const negocio = 'Mi Negocio';

  const navItems = [
    { key: 'inicio', label: 'Inicio', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> },
    { key: 'candidatos', label: 'Candidatos', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
    { key: 'mensajes', label: `Mensajes${noLeidos > 0 ? ` (${noLeidos})` : ''}`, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
    { key: 'negocio', label: 'Mi Negocio', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><rect x="9" y="14" width="6" height="8"/></svg> },
    { key: 'reportes', label: 'Mis Reportes', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg> },
  ];

  return (
    <div className="dc-wrapper">
      {/* ── Top Header ── */}
      <header className={'dc-header' + (sidebarCollapsed ? ' dc-header-collapsed' : '')}>
        {/* Left: logo + brand + hamburger */}
        <div className="dc-header-left">
          <img src="/src/img/logo.png" alt="Logo" className="dc-logo" />
          <span className="dc-app-name">PiendaEmpleo</span>
          <button className="dc-header-menu-btn" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} title="Toggle menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Center: page title */}
        <div className="dc-header-center">
          <p className="dc-header-page-title">Panel del Comerciante</p>
          <p className="dc-header-page-sub">Gestiona tus vacantes y candidatos</p>
        </div>

        {/* Right: user avatar + info */}
        <div className="dc-header-right">
          <div className="dc-user-avatar" style={{ overflow:'hidden', padding:0 }}>
            {fotoUrl
              ? <img src={fotoUrl} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
              : (usuario?.nombre_completo || 'U').split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase()}
          </div>
          <div className="dc-user-info">
            <span className="dc-user-name">{usuario?.nombre_completo || 'Usuario'}</span>
            <span className="dc-user-sub">{usuario?.correo_electronico || usuario?.celular || ''}</span>
          </div>
        </div>
      </header>

      {/* ── Body: sidebar + main ── */}
      <div className="dc-body">

        {/* Sidebar — always visible on desktop; collapsed = icons only */}
        <aside className={'dc-sidebar' + (sidebarCollapsed ? ' dc-sidebar-collapsed-mode' : '')}>
          <div className="dc-sidebar-divider" />

          {navItems.map((item) => (
            <button
              key={item.key}
              className={'dc-sidebar-item' + (activeTab === item.key ? ' dc-sidebar-active' : '')}
              onClick={() => setActiveTab(item.key)}
              title={sidebarCollapsed ? item.label : ''}
            >
              {item.icon}
              {!sidebarCollapsed && <span>{item.label}</span>}
            </button>
          ))}

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Cerrar Sesión at bottom */}
          <button className="dc-sidebar-logout" onClick={handleLogout} title={sidebarCollapsed ? 'Cerrar Sesión' : ''}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {!sidebarCollapsed && <span>Cerrar Sesión</span>}
          </button>
        </aside>

      {/* ── Content ── */}
      <main className="dc-main">

        {/* ── MENSAJES TAB — CHAT UI ── */}
        {activeTab === 'mensajes' && (
          <div style={{ display: 'flex', height: 'calc(100vh - 130px)', gap: '0', borderRadius: '14px', overflow: 'hidden', background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' }}>

            {/* LEFT: Conversation list */}
            <div style={{ width: chatAbierto ? '280px' : '100%', minWidth: chatAbierto ? '280px' : 'unset', borderRight: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#1a1a2e', margin: 0 }}>Mensajes</h2>
                <button style={{ fontSize: '0.75rem', color: '#008000', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }} onClick={cargarMensajes}>↻</button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {conversaciones.length === 0 ? (
                  <div style={{ padding: '32px 16px', textAlign: 'center', color: '#9ca3af' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '8px' }}>💬</div>
                    <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>Sin conversaciones</p>
                    <p style={{ fontSize: '0.75rem', marginTop: '4px' }}>Las invitaciones a candidatos aparecerán aquí</p>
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
                        fontFamily: 'Inter, sans-serif', transition: 'background 0.15s',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#1a1a2e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, flexShrink: 0 }}>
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
                {/* Chat header */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '10px', background: '#fff' }}>
                  <button onClick={() => setChatAbierto(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: '1.1rem', padding: '2px 6px' }}>←</button>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#1a1a2e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700 }}>
                    {chatAbierto.nombre_otro?.[0]?.toUpperCase()}
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1a1a2e' }}>{chatAbierto.nombre_otro}</span>
                </div>

                {/* Messages */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {mensajesChat.map((m) => {
                    const esMio = m.id_emisor === usuario?.id_usuario;
                    return (
                      <div key={m.id_mensaje} style={{ display: 'flex', justifyContent: esMio ? 'flex-end' : 'flex-start' }}>
                        <div style={{
                          maxWidth: '70%', padding: '10px 14px', borderRadius: esMio ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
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

                {/* Input */}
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
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.2s',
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
        )}

        {/* ── CANDIDATOS TAB ── */}
        {activeTab === 'candidatos' && (
          <section className="dc-section">
            <h2 className="dc-section-title">Candidatos a tus Vacantes</h2>
            <p className="dc-section-sub">Personas que se han postulado a tus ofertas</p>
            <button
              style={{ fontSize: '0.8rem', color: '#008000', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '14px', padding: 0 }}
              onClick={() => {
                setCargandoCandidatos(true);
                postulacionesService.misCandidatos()
                  .then(({ data }) => setMisCandidatos(data.candidatos))
                  .catch(console.error)
                  .finally(() => setCargandoCandidatos(false));
              }}
            >↻ Actualizar</button>
            {cargandoCandidatos ? (
              <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Cargando candidatos...</p>
            ) : misCandidatos.length === 0 ? (
              <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '32px', textAlign: 'center', color: '#9ca3af' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👥</div>
                <p style={{ fontWeight: 600, marginBottom: '4px' }}>No hay candidatos aún</p>
                <p style={{ fontSize: '0.8rem' }}>Cuando alguien se postule a tus vacantes, aparecerá aquí.</p>
              </div>
            ) : (
              <div className="dc-candidatos-list">
                {misCandidatos.map((c) => {
                  const estadoColors = {
                    'Enviado': { bg: '#f3f4f6', color: '#6b7280' },
                    'Visto': { bg: '#eff6ff', color: '#2563eb' },
                    'En Selección': { bg: '#f0fdf4', color: '#008000' },
                    'Finalizado': { bg: '#f0fdf4', color: '#15803d' },
                  };
                  const cfg = estadoColors[c.estado] || estadoColors['Enviado'];
                  return (
                    <div key={c.id_postulacion} className="dc-candidato-card">
                      <div className="dc-candidato-header">
                        <div className="dc-avatar" style={{ overflow:'hidden', padding:0 }}>
                          {c.foto_perfil
                            ? <img src={c.foto_perfil} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }} />
                            : (c.nombre_completo?.[0] || 'U').toUpperCase()}
                        </div>
                        <div className="dc-candidato-info">
                          <span className="dc-candidato-nombre">{c.nombre_completo}</span>
                          <span className="dc-candidato-meta" style={{ fontSize: '0.7rem', color: '#9ca3af' }}>
                            {c.titulo_empleo} — {c.nombre_negocio}
                          </span>
                          {c.barrio_vereda && (
                            <span className="dc-candidato-meta">📍 {c.barrio_vereda}</span>
                          )}
                        </div>
                        <span style={{ background: cfg.bg, color: cfg.color, fontSize: '0.65rem', fontWeight: 700, padding: '3px 8px', borderRadius: '20px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                          {c.estado}
                        </span>
                      </div>
                      {c.habilidades && c.habilidades.length > 0 && (
                        <div className="dc-habilidades-row">
                          <span className="dc-habilidades-label">Habilidades:</span>
                          <div className="dc-tags">
                            {c.habilidades.map((h, i) => (
                              <span key={i} className="dc-tag-habilidad">{h.nombre}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '8px', marginTop: '8px', fontSize: '0.72rem', color: '#9ca3af' }}>
                        <span>📅 {new Date(c.fecha_postulacion).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}</span>
                        {c.disponibilidad && <span>⚡ {c.disponibilidad}</span>}
                      </div>
                      <div className="dc-candidato-actions" style={{ marginTop: '10px', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="dc-btn-outline" onClick={() => {
                            perfilService.getPerfilUsuario(c.id_usuario)
                              .then(({ data }) => setPerfilCandidatoTab({ ...data, nombre_completo: c.nombre_completo, celular: c.celular }))
                              .catch(console.error);
                          }}>Ver Perfil</button>
                          <button className="dc-btn-orange" onClick={() => {
                            if (c.celular) window.open(`https://wa.me/57${c.celular}`, '_blank');
                          }}>WhatsApp</button>
                        </div>
                        {/* Estado change buttons */}
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {['Visto', 'En Selección', 'Finalizado'].map((est) => (
                            <button
                              key={est}
                              onClick={async () => {
                                try {
                                  await postulacionesService.cambiarEstado(c.id_postulacion, est);
                                  setMisCandidatos(prev => prev.map(x =>
                                    x.id_postulacion === c.id_postulacion ? { ...x, estado: est } : x
                                  ));
                                } catch (err) {
                                  setToast({ tipo: 'error', titulo: 'Error', mensaje: 'No se pudo actualizar el estado.' });
                                }
                              }}
                              style={{
                                padding: '4px 10px', fontSize: '0.68rem', fontWeight: 700,
                                border: `1.5px solid ${c.estado === est ? '#008000' : '#e5e7eb'}`,
                                borderRadius: '20px', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                                background: c.estado === est ? '#f0fdf4' : 'transparent',
                                color: c.estado === est ? '#008000' : '#6b7280',
                              }}
                            >
                              {est === 'Visto' ? '👁 Visto' : est === 'En Selección' ? '⭐ Seleccionado' : '🔒 Finalizar'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ── MI NEGOCIO TAB ── */}
        {activeTab === 'negocio' && (
          <section className="dc-section">
            <h2 className="dc-section-title">Mi Negocio</h2>
            <p className="dc-section-sub">Perfil público de tu comercio en PiendaEmpleo</p>

            {/* Photo upload */}
            <div style={{ display:'flex', alignItems:'center', gap:'14px', marginBottom:'20px', background:'#fff', borderRadius:'12px', padding:'16px', border:'1px solid #f3f4f6', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
              <div onClick={() => fotoInputRef.current?.click()} style={{ width:'64px', height:'64px', borderRadius:'50%', overflow:'hidden', cursor:'pointer', border:'2px solid #e5e7eb', flexShrink:0 }}>
                {fotoUrl ? (
                  <img src={fotoUrl} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                ) : (
                  <div style={{ width:'100%', height:'100%', background:'#008000', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem', fontWeight:800, color:'#fff' }}>
                    {(usuario?.nombre_completo?.[0] || 'U').toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <p style={{ fontWeight:700, fontSize:'0.85rem', color:'#1a1a2e', margin:'0 0 2px' }}>Foto de Perfil</p>
                <div style={{ display:'flex', gap:'6px', marginTop:'4px' }}>
                  <button type="button" onClick={() => fotoInputRef.current?.click()} disabled={subiendoFoto}
                    style={{ padding:'5px 10px', background:'transparent', border:'1.5px solid #008000', borderRadius:'8px', color:'#008000', fontSize:'0.75rem', fontWeight:600, cursor:'pointer', fontFamily:'Inter,sans-serif' }}>
                    {subiendoFoto ? 'Subiendo...' : '📷 ' + (fotoUrl ? 'Cambiar' : 'Agregar')}
                  </button>
                  {fotoUrl && (
                    <button type="button" onClick={async () => { try { await fotoService.eliminar(); setFotoUrl(null); } catch {} }}
                      style={{ padding:'5px 9px', background:'transparent', border:'1.5px solid #dc2626', borderRadius:'8px', color:'#dc2626', fontSize:'0.75rem', cursor:'pointer', fontFamily:'Inter,sans-serif' }}>✕</button>
                  )}
                </div>
                <p style={{ fontSize:'0.67rem', color:'#9ca3af', margin:'4px 0 0' }}>JPG, PNG o WEBP · Máx. 5MB</p>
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
                    setToast({ tipo:'exito', titulo:'Foto actualizada', mensaje:'Tu foto de perfil fue guardada.' });
                  } catch (err) {
                    setToast({ tipo:'error', titulo:'Error', mensaje:'No se pudo subir la foto.' });
                  } finally { setSubiendoFoto(false); e.target.value = ''; }
                }}
              />
            </div>

            {/* Stats cards */}
            {miNegocio && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '24px' }}>
                {[
                  { label: 'Total Vacantes', value: miNegocio.total_vacantes || 0, icon: '📋' },
                  { label: 'Vacantes Activas', value: miNegocio.vacantes_activas || 0, icon: '✅' },
                  { label: 'Total Postulados', value: miNegocio.total_postulados || 0, icon: '👥' },
                  { label: 'Candidatos Únicos', value: miNegocio.candidatos_unicos || 0, icon: '🏆' },
                ].map((s, i) => (
                  <div key={i} style={{ background: '#fff', borderRadius: '12px', padding: '16px', border: '1px solid #f3f4f6', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{s.icon}</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1a1a2e', lineHeight: 1 }}>{s.value}</div>
                    <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '4px' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Business profile card OR form */}
            {!editandoNegocio && miNegocio ? (
              <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid #f3f4f6', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1a1a2e', margin: '0 0 4px' }}>{miNegocio.nombre_negocio}</h3>
                    {miNegocio.sector_principal && <span style={{ background: '#f0fdf4', color: '#008000', fontSize: '0.72rem', fontWeight: 600, padding: '2px 10px', borderRadius: '20px', border: '1px solid #bbf7d0' }}>{miNegocio.sector_principal}</span>}
                  </div>
                  <button className="dc-ver-btn" style={{ width: 'auto', padding: '7px 14px' }} onClick={() => setEditandoNegocio(true)}>✏️ Editar</button>
                </div>
                {miNegocio.descripcion && <p style={{ fontSize: '0.85rem', color: '#374151', marginBottom: '12px', lineHeight: 1.6 }}>{miNegocio.descripcion}</p>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {miNegocio.direccion && <div style={{ display: 'flex', gap: '8px', fontSize: '0.82rem', color: '#6b7280' }}><span>📍</span><span>{miNegocio.direccion}{miNegocio.barrio_zona ? `, ${miNegocio.barrio_zona}` : ''}</span></div>}
                  {miNegocio.celular_negocio && <div style={{ display: 'flex', gap: '8px', fontSize: '0.82rem', color: '#6b7280' }}><span>📱</span><span>+57 {miNegocio.celular_negocio}</span></div>}
                  {miNegocio.sitio_web && <div style={{ display: 'flex', gap: '8px', fontSize: '0.82rem', color: '#6b7280' }}><span>🌐</span><a href={miNegocio.sitio_web} target="_blank" rel="noreferrer" style={{ color: '#008000' }}>{miNegocio.sitio_web}</a></div>}
                </div>
              </div>
            ) : (
              /* FORM */
              <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid #f3f4f6', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1a1a2e', marginBottom: '16px' }}>
                  {miNegocio ? 'Editar Perfil del Negocio' : 'Registra tu Negocio'}
                </h3>
                {[
                  { key: 'nombre_negocio', label: 'Nombre del Negocio *', placeholder: 'Ej: Panadería El Buen Pan', required: true },
                  { key: 'sector_principal', label: 'Sector / Tipo de Negocio', placeholder: 'Ej: Panadería, Tienda, Taller...' },
                  { key: 'descripcion', label: 'Descripción', placeholder: 'Cuéntales a los candidatos sobre tu negocio...', multiline: true },
                  { key: 'direccion', label: 'Dirección', placeholder: 'Carrera 4 # 10-20, Centro' },
                  { key: 'barrio_zona', label: 'Barrio / Zona', placeholder: 'Barrio Centro, Vereda La Quina...' },
                  { key: 'celular_negocio', label: 'Celular del Negocio', placeholder: '3XX XXX XXXX' },
                  { key: 'sitio_web', label: 'Sitio Web / Red Social', placeholder: 'https://...' },
                ].map((f) => (
                  <div key={f.key} style={{ marginBottom: '14px' }}>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '6px' }}>{f.label}</label>
                    {f.multiline ? (
                      <textarea
                        value={formNegocio[f.key]}
                        onChange={(e) => setFormNegocio(prev => ({ ...prev, [f.key]: e.target.value }))}
                        placeholder={f.placeholder}
                        rows={3}
                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '0.85rem', fontFamily: 'Inter, sans-serif', resize: 'vertical', outline: 'none' }}
                      />
                    ) : (
                      <input
                        type="text"
                        value={formNegocio[f.key]}
                        onChange={(e) => setFormNegocio(prev => ({ ...prev, [f.key]: e.target.value }))}
                        placeholder={f.placeholder}
                        style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '0.85rem', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                      />
                    )}
                  </div>
                ))}
                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                  {miNegocio && (
                    <button className="dc-btn-outline" onClick={() => setEditandoNegocio(false)} style={{ flex: 1 }}>Cancelar</button>
                  )}
                  <button
                    className="dc-btn-orange"
                    style={{ flex: 2 }}
                    disabled={guardandoNegocio}
                    onClick={async () => {
                      if (!formNegocio.nombre_negocio.trim()) {
                        setToast({ tipo: 'error', titulo: 'Campo requerido', mensaje: 'El nombre del negocio es obligatorio.' });
                        return;
                      }
                      setGuardandoNegocio(true);
                      try {
                        const { data } = await negocioService.save(formNegocio);
                        setMiNegocio(prev => ({ ...(prev || {}), ...data.negocio }));
                        setEditandoNegocio(false);
                        setToast({ tipo: 'exito', titulo: '¡Guardado!', mensaje: 'El perfil del negocio fue actualizado.' });
                      } catch (err) {
                        setToast({ tipo: 'error', titulo: 'Error', mensaje: err.response?.data?.message || 'No se pudo guardar.' });
                      } finally {
                        setGuardandoNegocio(false);
                      }
                    }}
                  >
                    {guardandoNegocio ? 'Guardando...' : 'Guardar Negocio'}
                  </button>
                </div>
              </div>
            )}
            <div style={{ height: '80px' }} />
          </section>
        )}

        {/* ── INICIO TAB ── */}
        {activeTab === 'inicio' && (
        <>

        {/* Welcome banner (inicio only) */}
        <div className="dc-welcome-banner">
          <div className="dc-welcome-text-col">
            <h2 className="dc-welcome-title">¡Bienvenido, {usuario?.nombre_completo?.split(' ')[0]}!</h2>
            <p className="dc-welcome-sub">Explora las vacantes que tienes activas y tus candidatos</p>
          </div>
          <div className="dc-welcome-badge">
            <span className="dc-welcome-badge-num">{stats.vacantesActivas}</span>
            <span className="dc-welcome-badge-label">Vacantes activas</span>
          </div>
        </div>

        {/* END inicio block */}
        </>
        )}

        {/* ── Perfil modal from Candidatos tab (outside any tab block) ── */}
        {perfilCandidatoTab && (
          <div className="mp-overlay" onClick={() => setPerfilCandidatoTab(null)}>
            <div className="mp-card mp-perfil-card" onClick={(e) => e.stopPropagation()}>
              <div className="mp-header">
                <h2 className="mp-title">Hoja de Vida</h2>
                <button className="mp-close" onClick={() => setPerfilCandidatoTab(null)}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
                <div className="mp-section">
                <h3 className="mp-section-title">Perfil de Identidad</h3>
                <div className="mp-perfil-row">
                  <div className="mp-avatar" style={{ overflow: 'hidden', padding: 0 }}>
                    {perfilCandidatoTab.perfil?.foto_perfil
                      ? <img src={perfilCandidatoTab.perfil.foto_perfil} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                      : (perfilCandidatoTab.perfil?.nombre_completo?.[0] || 'U').toUpperCase()}
                  </div>
                  <div className="mp-info">
                    <p className="mp-nombre">{perfilCandidatoTab.perfil?.nombre_completo}</p>
                    {perfilCandidatoTab.perfil?.barrio_vereda && <p className="mp-meta">Barrio/Vereda: <strong>{perfilCandidatoTab.perfil.barrio_vereda}</strong></p>}
                    {perfilCandidatoTab.perfil?.direccion_residencia && <p className="mp-meta">Dirección: {perfilCandidatoTab.perfil.direccion_residencia}</p>}
                    {perfilCandidatoTab.perfil?.disponibilidad && <span className="mp-disp-badge">{perfilCandidatoTab.perfil.disponibilidad}</span>}
                  </div>
                </div>
              </div>
              <div className="mp-section">
                <h3 className="mp-section-title">Contacto</h3>
                <div className="mp-contact-row"><span>📱</span><span>{perfilCandidatoTab.perfil?.celular ? `+57 ${perfilCandidatoTab.perfil.celular}` : 'No registrado'}</span></div>
                {perfilCandidatoTab.perfil?.correo_electronico && <div className="mp-contact-row"><span>✉️</span><span>{perfilCandidatoTab.perfil.correo_electronico}</span></div>}
              </div>
              {perfilCandidatoTab.habilidades?.length > 0 && (
                <div className="mp-section">
                  <h3 className="mp-section-title">Mapa de Competencias</h3>
                  <div className="mp-tags-row">
                    {perfilCandidatoTab.habilidades.map((h, i) => <span key={i} className="mp-habilidad-tag">{h.nombre}</span>)}
                  </div>
                </div>
              )}
              {perfilCandidatoTab.experiencia?.length > 0 && (
                <div className="mp-section">
                  <h3 className="mp-section-title">Historial de Experiencia</h3>
                  <div className="mp-exp-list">
                    {perfilCandidatoTab.experiencia.map((exp, i) => (
                      <div key={i} className="mp-exp-item">
                        <p className="mp-exp-lugar">{exp.lugar}</p>
                        <p className="mp-exp-duracion">⏱ {exp.duracion}</p>
                        {exp.referencia && <p className="mp-exp-ref">Ref: {exp.referencia}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button className="mp-whatsapp-btn" onClick={() => {
                if (perfilCandidatoTab.perfil?.celular) window.open(`https://wa.me/57${perfilCandidatoTab.perfil.celular}`, '_blank');
              }}>📱 Contactar por WhatsApp</button>
              <button className="mp-close-btn" onClick={() => setPerfilCandidatoTab(null)}>Cerrar</button>
            </div>
          </div>
        )}

        {/* ── RESTO INICIO (stats, vacantes, feed) ── */}
        {activeTab === 'inicio' && (
        <>

        {/* Stats row */}
        <div className="dc-stats-row">
          <div className="dc-stat-card">
            <span className="dc-stat-number">{stats.vacantesActivas}</span>
            <span className="dc-stat-label">Vacantes Activas</span>
          </div>
          <div className="dc-stat-divider" />
          <div className="dc-stat-card">
            <span className="dc-stat-number">{stats.postuladosNuevos}</span>
            <span className="dc-stat-label">Postulados Nuevos</span>
          </div>
        </div>

        {/* Vacantes activas */}
        <section className="dc-section">
          <h2 className="dc-section-title">Tus Vacantes Activas</h2>
          {cargandoVacantes ? (
            <p style={{ color: '#9ca3af', fontSize: '0.85rem' }}>Cargando vacantes...</p>
          ) : vacantes.length === 0 ? (
            <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '20px', textAlign: 'center', color: '#9ca3af', fontSize: '0.85rem' }}>
              No tienes vacantes publicadas aun. Usa el botón + para crear una.
            </div>
          ) : (
            <div className="dc-vacantes-scroll">
              {vacantes.map((v) => (
                <div key={v.id_vacante} className="dc-vacante-card">
                  <p className="dc-vacante-titulo">{v.titulo_empleo}</p>
                  <p style={{ fontSize: '0.72rem', color: '#9ca3af', marginBottom: '8px' }}>{v.nombre_negocio} · {v.sector_zona}</p>
                  <div className="dc-vacante-toggle-row">
                    <span className={vacantesState[v.id_vacante] ? 'dc-badge-activa' : 'dc-badge-inactiva'}>
                      {vacantesState[v.id_vacante] ? 'Activa' : 'Inactiva'}
                    </span>
                    <button
                      className={'dc-toggle' + (vacantesState[v.id_vacante] ? ' dc-toggle-on' : '')}
                      onClick={() => toggleVacante(v.id_vacante)}
                      aria-label="Activar/desactivar vacante"
                    >
                      <span className="dc-toggle-thumb" />
                    </button>
                  </div>
                  <p className="dc-postulados-label">Postulados:</p>
                  <div className="dc-badges-row">
                    <span className="dc-badge-gray">{v.sin_revisar || 0} Sin Revisar</span>
                    {parseInt(v.preseleccionados) > 0 && (
                      <span className="dc-badge-orange">{v.preseleccionados} Preseleccionado</span>
                    )}
                    {v.es_urgente && (
                      <span style={{ background: '#fef2f2', color: '#dc2626', fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: '20px', border: '1px solid #fecaca' }}>Urgente</span>
                    )}
                  </div>
                  <button
                    className="dc-ver-btn"
                    onClick={() => setVacantePostulados(v)}
                  >
                    Ver Postulados ({v.total_postulados || 0})
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Feed candidatos */}
        <section className="dc-section">
          <h2 className="dc-section-title">Feed de Candidatos Sugeridos</h2>
          <p className="dc-section-sub">
            Algoritmo de Matching local: Basado en habilidades practicas y cercania
          </p>
          {candidatos.length === 0 ? (
            <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '20px', textAlign: 'center', color: '#9ca3af', fontSize: '0.85rem' }}>
              Aún no hay candidatos disponibles con habilidades registradas.
            </div>
          ) : (
            <div className="dc-candidatos-list">
              {candidatos.map((c) => (
                <div key={c.id_usuario} className="dc-candidato-card">
                  <div className="dc-candidato-header">
                    <div className="dc-avatar" style={{ overflow:'hidden', padding:0 }}>
                      {c.foto_perfil
                        ? <img src={c.foto_perfil} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }} />
                        : (c.nombre_completo?.[0] || 'U').toUpperCase()}
                    </div>
                    <div className="dc-candidato-info">
                      <span className="dc-candidato-nombre">{c.nombre_corto || c.nombre_completo}</span>
                      <span className="dc-candidato-meta">
                        {c.edad ? `&bull; ${c.edad} años` : ''} {c.barrio_vereda ? `&bull; ${c.barrio_vereda}` : ''}
                      </span>
                    </div>
                  </div>
                  {c.habilidades && c.habilidades.length > 0 && (
                    <div className="dc-habilidades-row">
                      <span className="dc-habilidades-label">Habilidades:</span>
                      <div className="dc-tags">
                        {c.habilidades.map((h, i) => (
                          <span key={i} className="dc-tag-habilidad">{h.nombre}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {c.disponibilidad && (
                    <div className="dc-cercania-row">
                      <span className="dc-cercania-label">Disponibilidad</span>
                      <span className="dc-tag-cercania">{c.disponibilidad}</span>
                    </div>
                  )}
                  <div className="dc-candidato-actions">
                    <button className="dc-btn-outline" onClick={() => handleVerPerfil(c)}>Ver Perfil Completo</button>
                    <button className="dc-btn-orange" onClick={() => handleInvitar(c)}>Invitar a Postularse</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Bottom spacing for nav */}
        <div style={{ height: '80px' }} />
        </>
        )}

        {/* ── MIS REPORTES TAB ── */}
        {activeTab === 'reportes' && (
          <section className="dc-section">
            <h2 className="dc-section-title">Mis Reportes de Soporte</h2>
            <p className="dc-section-sub">Aquí puedes ver el estado de tus reportes enviados al equipo de PiendaEmpleo</p>
            <button style={{ fontSize:'0.8rem', color:'#008000', background:'none', border:'none', cursor:'pointer', marginBottom:'14px', padding:0 }}
              onClick={() => { setCargandoReportes(true); reportesService.mis().then(({data})=>setMisReportes(data.reportes)).catch(console.error).finally(()=>setCargandoReportes(false)); }}>
              ↻ Actualizar
            </button>
            {cargandoReportes ? (
              <p style={{ color:'#9ca3af', fontSize:'0.85rem' }}>Cargando reportes...</p>
            ) : misReportes.length === 0 ? (
              <div style={{ background:'#f9fafb', borderRadius:'12px', padding:'32px', textAlign:'center', color:'#9ca3af' }}>
                <div style={{ fontSize:'2rem', marginBottom:'8px' }}>📋</div>
                <p style={{ fontWeight:600, marginBottom:'4px' }}>No tienes reportes aún</p>
                <p style={{ fontSize:'0.8rem' }}>Usa el botón ❓ para enviar un reporte al equipo de soporte.</p>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                {misReportes.map(r => {
                  const est = { pendiente:{ bg:'#fef3c7', color:'#d97706', label:'⏳ Pendiente' }, en_revision:{ bg:'#eff6ff', color:'#2563eb', label:'🔍 En revisión' }, resuelto:{ bg:'#f0fdf4', color:'#008000', label:'✅ Resuelto' } };
                  const cfg = est[r.estado] || est.pendiente;
                  return (
                    <div key={r.id_reporte} style={{ background:'#fff', borderRadius:'12px', padding:'16px', border:'1px solid #f3f4f6', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'8px' }}>
                        <div>
                          <p style={{ fontWeight:700, fontSize:'0.9rem', color:'#1a1a2e', margin:'0 0 2px' }}>{r.asunto}</p>
                          <span style={{ background:'#f3f4f6', color:'#6b7280', fontSize:'0.7rem', padding:'2px 8px', borderRadius:'20px' }}>{r.tipo}</span>
                        </div>
                        <span style={{ background:cfg.bg, color:cfg.color, fontSize:'0.75rem', fontWeight:700, padding:'4px 10px', borderRadius:'20px', whiteSpace:'nowrap' }}>{cfg.label}</span>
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
            <div style={{ height:'80px' }} />
          </section>
        )}

        {(activeTab === 'mensajes' || activeTab === 'candidatos') && <div style={{ height: '40px' }} />}
        {activeTab === 'inicio' && <div style={{ height: '0' }} />}
      </main>
      </div>

      {/* ── Modal: Ver Perfil de Candidato ── */}
      {perfilCandidato && (
        <div className="mp-overlay" onClick={() => setPerfilCandidato(null)}>
          <div className="mp-card mp-perfil-card" onClick={(e) => e.stopPropagation()}>
            <div className="mp-header">
              <h2 className="mp-title">Hoja de Vida</h2>
              <button className="mp-close" onClick={() => setPerfilCandidato(null)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            {perfilCandidato.loading ? (
              <div className="mp-loading">Cargando perfil...</div>
            ) : perfilCandidato.data ? (() => {
              const { perfil, habilidades, experiencia } = perfilCandidato.data;
              return (
                <>
                  <div className="mp-section">
                    <h3 className="mp-section-title">Perfil de Identidad</h3>
                    <div className="mp-perfil-row">
                  <div className="mp-avatar" style={{ overflow: 'hidden', padding: 0 }}>
                    {perfil.foto_perfil
                      ? <img src={perfil.foto_perfil} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                      : (perfil.nombre_completo?.[0] || 'U').toUpperCase()}
                  </div>
                      <div className="mp-info">
                        <p className="mp-nombre">{perfil.nombre_completo}</p>
                        {perfil.barrio_vereda && <p className="mp-meta">Barrio/Vereda: <strong>{perfil.barrio_vereda}</strong></p>}
                        {perfil.direccion_residencia && <p className="mp-meta">Dirección: {perfil.direccion_residencia}</p>}
                        {perfil.disponibilidad && <span className="mp-disp-badge">{perfil.disponibilidad}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="mp-section">
                    <h3 className="mp-section-title">Contacto</h3>
                    <div className="mp-contact-row"><span>📱</span><span>{perfil.celular ? `+57 ${perfil.celular}` : 'No registrado'}</span></div>
                    {perfil.correo_electronico && <div className="mp-contact-row"><span>✉️</span><span>{perfil.correo_electronico}</span></div>}
                  </div>
                  {habilidades.length > 0 && (
                    <div className="mp-section">
                      <h3 className="mp-section-title">Mapa de Competencias</h3>
                      <div className="mp-tags-row">
                        {habilidades.map((h, i) => <span key={i} className="mp-habilidad-tag">{h.nombre}</span>)}
                      </div>
                    </div>
                  )}
                  {experiencia.length > 0 && (
                    <div className="mp-section">
                      <h3 className="mp-section-title">Historial de Experiencia</h3>
                      <div className="mp-exp-list">
                        {experiencia.map((exp, i) => (
                          <div key={i} className="mp-exp-item">
                            <p className="mp-exp-lugar">{exp.lugar}</p>
                            <p className="mp-exp-duracion">⏱ {exp.duracion}</p>
                            {exp.referencia && <p className="mp-exp-ref">Ref: {exp.referencia}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <button className="mp-whatsapp-btn" onClick={() => {
                    if (perfil.celular) window.open(`https://wa.me/57${perfil.celular}`, '_blank');
                  }}>📱 Contactar por WhatsApp</button>
                  <button className="mp-close-btn" onClick={() => setPerfilCandidato(null)}>Cerrar</button>
                </>
              );
            })() : null}
          </div>
        </div>
      )}

      {/* ── Modal: Invitar a Postularse ── */}
      {invitarCandidato && (
        <div className="mp-overlay" onClick={() => setInvitarCandidato(null)}>
          <div className="mp-card" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="mp-header">
              <div>
                <h2 className="mp-title">Invitar a Postularse</h2>
                <p className="mp-subtitle">{invitarCandidato.nombre_completo}</p>
              </div>
              <button className="mp-close" onClick={() => setInvitarCandidato(null)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="mp-body">
              <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '14px' }}>
                Selecciona la vacante para invitar a <strong>{invitarCandidato.nombre_completo?.split(' ')[0]}</strong>:
              </p>
              {vacantes.filter(v => vacantesState[v.id_vacante]).map((v) => (
                <button
                  key={v.id_vacante}
                  onClick={() => handleEnviarInvitacion(v)}
                  style={{
                    width: '100%', padding: '12px 14px', marginBottom: '8px',
                    background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: '12px',
                    cursor: 'pointer', textAlign: 'left', fontFamily: 'Inter, sans-serif',
                    transition: 'border-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => e.target.style.borderColor = '#008000'}
                  onMouseLeave={(e) => e.target.style.borderColor = '#e5e7eb'}
                >
                  <p style={{ fontWeight: 700, fontSize: '0.875rem', color: '#1a1a2e', margin: '0 0 2px' }}>{v.titulo_empleo}</p>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>{v.nombre_negocio} · {v.sector_zona}</p>
                </button>
              ))}
              {vacantes.filter(v => vacantesState[v.id_vacante]).length === 0 && (
                <p style={{ color: '#9ca3af', fontSize: '0.85rem', textAlign: 'center', padding: '16px 0' }}>
                  No tienes vacantes activas para invitar.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Postulados ── */}
      {vacantePostulados && (
        <ModalPostulados
          vacante={vacantePostulados}
          onClose={() => setVacantePostulados(null)}
        />
      )}

      {/* ── Modal Nueva Vacante ── */}
      {mostrarModal && (
        <ModalNuevaVacante
          onClose={() => setMostrarModal(false)}
          onExito={handleVacanteExito}
          onError={handleVacanteError}
        />
      )}

      {/* ── Toast popup ── */}
      {toast && (
        <div className="toast-overlay" onClick={() => setToast(null)}>
          <div className="toast-card" onClick={(e) => e.stopPropagation()}>
            <div className={'toast-icon ' + (toast.tipo === 'exito' ? 'toast-icon-success' : 'toast-icon-error')}>
              {toast.tipo === 'exito' ? '✅' : '❌'}
            </div>
            <h3 className="toast-title">{toast.titulo}</h3>
            <p className="toast-msg">{toast.mensaje}</p>
            <button
              className={'toast-btn ' + (toast.tipo === 'exito' ? 'toast-btn-success' : 'toast-btn-error')}
              onClick={() => setToast(null)}
            >
              {toast.tipo === 'exito' ? 'Perfecto' : 'Entendido'}
            </button>
          </div>
        </div>
      )}

      {/* ── Soporte FAB ── */}
      <button
        title="Soporte / Reportar problema"
        onClick={() => setModalSoporte(true)}
        style={{ position:'fixed', bottom:'148px', right:'20px', width:'52px', height:'52px', borderRadius:'50%', background:'#008000', border:'none', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'0 4px 16px rgba(0,128,0,0.4)', zIndex:89 }}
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
                <input type="text" placeholder="Ej: No puedo publicar una vacante" value={formSoporte.asunto} onChange={e=>setFormSoporte(p=>({...p,asunto:e.target.value}))} style={{width:'100%',padding:'10px 14px',border:'1.5px solid #e5e7eb',borderRadius:'10px',fontSize:'0.85rem',fontFamily:'Inter,sans-serif',outline:'none'}} />
              </div>
              <div style={{marginBottom:'16px'}}>
                <label style={{fontSize:'0.82rem',fontWeight:600,color:'#374151',display:'block',marginBottom:'6px'}}>Descripción *</label>
                <textarea rows={4} placeholder="Describe tu problema o consulta con el mayor detalle posible..." value={formSoporte.descripcion} onChange={e=>setFormSoporte(p=>({...p,descripcion:e.target.value}))} style={{width:'100%',padding:'10px 14px',border:'1.5px solid #e5e7eb',borderRadius:'10px',fontSize:'0.85rem',fontFamily:'Inter,sans-serif',outline:'none',resize:'vertical'}} />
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

      {/* ── FAB ── */}
      <button className="dc-fab" title="Publicar nueva vacante" onClick={() => setMostrarModal(true)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>

      {/* ── Bottom Nav ── */}
      <nav className="dc-bottom-nav">
        <button
          className={'dc-nav-item' + (activeTab === 'inicio' ? ' dc-nav-active' : '')}
          onClick={() => setActiveTab('inicio')}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span>Inicio</span>
        </button>
        <button
          className={'dc-nav-item' + (activeTab === 'candidatos' ? ' dc-nav-active' : '')}
          onClick={() => setActiveTab('candidatos')}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <span>Candidatos</span>
        </button>
        <button
          className={'dc-nav-item' + (activeTab === 'mensajes' ? ' dc-nav-active' : '')}
          onClick={() => setActiveTab('mensajes')}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span>Mensajes</span>
        </button>
        <button
          className={'dc-nav-item' + (activeTab === 'negocio' ? ' dc-nav-active' : '')}
          onClick={() => setActiveTab('negocio')}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <rect x="9" y="14" width="6" height="8"/>
          </svg>
          <span>Mi Negocio</span>
        </button>
      </nav>
    </div>
  );
};

export default DashboardComerciante;
