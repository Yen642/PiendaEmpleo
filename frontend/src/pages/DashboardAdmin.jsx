import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService, reportesService } from '../services/api';
import './DashboardAdmin.css';

const ROLES = ['Buscador', 'Comerciante', 'Administrador'];
const rolColor = {
  Buscador:       { bg: '#f0fdf4', color: '#008000', border: '#bbf7d0' },
  Comerciante:    { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
  Administrador:  { bg: '#fef3c7', color: '#d97706', border: '#fde68a' },
};
const estadoColor = {
  pendiente:   { bg: '#fef3c7', color: '#d97706' },
  en_revision: { bg: '#eff6ff', color: '#2563eb' },
  resuelto:    { bg: '#f0fdf4', color: '#008000' },
};

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const usuarioRaw = localStorage.getItem('usuario');
  const admin = usuarioRaw ? JSON.parse(usuarioRaw) : null;

  const [activeTab, setActiveTab] = useState('usuarios');
  const [stats, setStats] = useState(null);
  const [toast, setToast] = useState(null);
  const [noLeidos, setNoLeidos] = useState(0);

  // Usuarios
  const [usuarios, setUsuarios] = useState([]);
  const [totalU, setTotalU] = useState(0);
  const [paginaU, setPaginaU] = useState(1);
  const [totalPaginasU, setTotalPaginasU] = useState(1);
  const [buscarU, setBuscarU] = useState('');
  const [filtroRol, setFiltroRol] = useState('');
  const [cargandoU, setCargandoU] = useState(false);

  // Ofertas
  const [vacantes, setVacantes] = useState([]);
  const [totalV, setTotalV] = useState(0);
  const [paginaV, setPaginaV] = useState(1);
  const [totalPaginasV, setTotalPaginasV] = useState(1);
  const [buscarV, setBuscarV] = useState('');
  const [filtroActiva, setFiltroActiva] = useState('');
  const [cargandoV, setCargandoV] = useState(false);

  // Reportes
  const [reportes, setReportes] = useState([]);
  const [totalR, setTotalR] = useState(0);
  const [cargandoR, setCargandoR] = useState(false);
  const [reporteAbierto, setReporteAbierto] = useState(null);

  // Modal usuario
  const [modal, setModal] = useState(null);
  const [usuarioSel, setUsuarioSel] = useState(null);
  const [form, setForm] = useState({ nombre_completo:'', celular:'', correo_electronico:'', contrasena:'', rol:'Buscador', barrio_vereda:'', direccion_residencia:'' });
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState('');

  const showToast = (tipo, titulo, mensaje) => {
    setToast({ tipo, titulo, mensaje });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Load stats ──────────────────────────────────────────────────
  const cargarStats = async () => {
    try {
      const { data } = await adminService.estadisticas();
      setStats(data);
    } catch {}
  };

  const cargarNoLeidos = async () => {
    try {
      const { data } = await reportesService.noLeidos();
      setNoLeidos(data.no_leidos);
    } catch {}
  };

  useEffect(() => { cargarStats(); cargarNoLeidos(); }, []);

  // ── Load usuarios ───────────────────────────────────────────────
  const cargarUsuarios = useCallback(async () => {
    setCargandoU(true);
    try {
      const { data } = await adminService.listarUsuarios({ buscar: buscarU || undefined, rol: filtroRol || undefined, pagina: paginaU, limite: 15 });
      setUsuarios(data.usuarios); setTotalU(data.total); setTotalPaginasU(data.totalPaginas);
    } catch {} finally { setCargandoU(false); }
  }, [buscarU, filtroRol, paginaU]);

  useEffect(() => { if (activeTab === 'usuarios') cargarUsuarios(); }, [activeTab, cargarUsuarios]);

  // ── Load vacantes ───────────────────────────────────────────────
  const cargarVacantes = useCallback(async () => {
    setCargandoV(true);
    try {
      const { data } = await adminService.listarVacantes({ buscar: buscarV || undefined, activa: filtroActiva, pagina: paginaV, limite: 15 });
      setVacantes(data.vacantes); setTotalV(data.total); setTotalPaginasV(data.totalPaginas);
    } catch {} finally { setCargandoV(false); }
  }, [buscarV, filtroActiva, paginaV]);

  useEffect(() => { if (activeTab === 'ofertas') cargarVacantes(); }, [activeTab, cargarVacantes]);

  // ── Load reportes ───────────────────────────────────────────────
  const cargarReportes = useCallback(async () => {
    setCargandoR(true);
    try {
      const { data } = await reportesService.listar({ limite: 50 });
      setReportes(data.reportes); setTotalR(data.total); setNoLeidos(data.no_leidos);
    } catch {} finally { setCargandoR(false); }
  }, []);

  useEffect(() => { if (activeTab === 'reportes') cargarReportes(); }, [activeTab, cargarReportes]);

  // ── Handlers usuarios ───────────────────────────────────────────
  const abrirCrear = () => {
    setForm({ nombre_completo:'', celular:'', correo_electronico:'', contrasena:'', rol:'Buscador', barrio_vereda:'', direccion_residencia:'' });
    setFormError(''); setModal('crear');
  };

  const abrirEditar = (u) => {
    setUsuarioSel(u);
    setForm({ nombre_completo: u.nombre_completo||'', celular: u.celular||'', correo_electronico: u.correo_electronico||'', contrasena:'', rol: u.rol||'Buscador', barrio_vereda: u.barrio_vereda||'', direccion_residencia: u.direccion_residencia||'' });
    setFormError(''); setModal('editar');
  };

  const handleGuardar = async () => {
    setFormError('');
    if (!form.nombre_completo.trim() || !form.celular.trim()) { setFormError('Nombre y celular son obligatorios.'); return; }
    if (modal === 'crear' && !form.contrasena.trim()) { setFormError('La contraseña es obligatoria.'); return; }
    setGuardando(true);
    try {
      if (modal === 'crear') {
        await adminService.crearUsuario(form);
        showToast('exito', 'Usuario creado', `"${form.nombre_completo}" creado.`);
      } else {
        const payload = { ...form };
        if (!payload.contrasena) delete payload.contrasena; else { payload.nueva_contrasena = payload.contrasena; delete payload.contrasena; }
        await adminService.editarUsuario(usuarioSel.id_usuario, payload);
        showToast('exito', 'Actualizado', `"${form.nombre_completo}" actualizado.`);
      }
      setModal(null); cargarUsuarios(); cargarStats();
    } catch (err) { setFormError(err.response?.data?.message || 'Error.'); }
    finally { setGuardando(false); }
  };

  const handleEliminar = async () => {
    setGuardando(true);
    try {
      await adminService.eliminarUsuario(usuarioSel.id_usuario);
      showToast('exito', 'Eliminado', `"${usuarioSel.nombre_completo}" eliminado.`);
      setModal(null); cargarUsuarios(); cargarStats();
    } catch (err) { showToast('error', 'Error', err.response?.data?.message || 'No se pudo eliminar.'); setModal(null); }
    finally { setGuardando(false); }
  };

  const marcarReporteLeido = async (r) => {
    setReporteAbierto(r);
    if (!r.leido) {
      try { await reportesService.actualizar(r.id_reporte, {}); cargarReportes(); } catch {}
    }
  };

  const [respuestaReporte, setRespuestaReporte] = useState('');

  const cambiarEstadoReporte = async (id, estado) => {
    try {
      await reportesService.actualizar(id, { estado, respuesta: respuestaReporte || undefined });
      setRespuestaReporte('');
      cargarReportes();
      setReporteAbierto(prev => prev ? { ...prev, estado } : null);
      if (respuestaReporte) showToast('exito', 'Notificado', 'Usuario notificado vía Mensajes.');
    } catch {}
  };

  const navItems = [
    {
      key: 'usuarios', label: 'Usuarios',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    },
    {
      key: 'ofertas', label: 'Ofertas',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
    },
    {
      key: 'reportes', label: `Reportes${noLeidos > 0 ? ` (${noLeidos})` : ''}`,
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    },
  ];

  return (
    <div className="da-wrapper">
      {/* Header */}
      <header className="da-header">
        <div className="da-header-left">
          <img src="/src/img/logo.png" alt="Logo" className="da-logo" />
          <span className="da-app-name">PiendaEmpleo</span>
          <span className="da-admin-badge">Admin</span>
        </div>
        <div className="da-header-center">
          <p className="da-header-title">Panel de Administración</p>
          <p className="da-header-sub">Gestión de PiendaEmpleo — Piendamó</p>
        </div>
        <div className="da-header-right">
          <div className="da-user-avatar">{(admin?.nombre_completo||'A').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()}</div>
          <div className="da-user-info">
            <span className="da-user-name">{admin?.nombre_completo||'Admin'}</span>
            <span className="da-user-sub">{admin?.correo_electronico||''}</span>
          </div>
        </div>
      </header>

      <div className="da-body">
        {/* Sidebar */}
        <aside className="da-sidebar">
          <div className="da-sidebar-divider" />
          {navItems.map(item => (
            <button key={item.key} className={'da-sidebar-item' + (activeTab === item.key ? ' da-sidebar-active' : '')} onClick={() => setActiveTab(item.key)}>
              <span className="da-sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
          {/* Spacer */}
          <div style={{ flex: 1 }} />
          {/* Cerrar Sesión */}
          <button
            className="da-sidebar-item"
            onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('usuario'); navigate('/login', { replace: true }); }}
            style={{ color: '#6b7280' }}
            onMouseEnter={e => e.currentTarget.style.color = '#dc2626'}
            onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}
          >
            <span className="da-sidebar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </span>
            <span>Cerrar Sesión</span>
          </button>
        </aside>

        {/* Main content */}
        <main className="da-main">

          {/* ── INICIO ── */}
          {activeTab === 'inicio' && (
            <div>
              <div className="da-page-title">
                <h1>Panel de Administración</h1>
                <p className="da-page-sub">Resumen general de PiendaEmpleo</p>
              </div>
              {stats && (
                <div className="da-stats-grid">
                  {[
                    { label: 'Total Usuarios', value: stats.usuarios.total_usuarios, icon: '👥', color: '#1a1a2e' },
                    { label: 'Solicitantes', value: stats.usuarios.total_buscadores, icon: '🔍', color: '#008000' },
                    { label: 'Comerciantes', value: stats.usuarios.total_comerciantes, icon: '🏪', color: '#2563eb' },
                    { label: 'Vacantes Activas', value: stats.vacantes.vacantes_activas, icon: '📋', color: '#008000' },
                    { label: 'Postulaciones', value: stats.postulaciones.total, icon: '📨', color: '#7c3aed' },
                    { label: 'Admins', value: stats.usuarios.total_admins, icon: '🛡️', color: '#d97706' },
                    { label: 'Total Vacantes', value: stats.vacantes.total_vacantes, icon: '📌', color: '#374151' },
                    { label: 'Reportes Nuevos', value: noLeidos, icon: '🔔', color: '#dc2626' },
                  ].map((s, i) => (
                    <div key={i} className="da-stat-card">
                      <span className="da-stat-icon">{s.icon}</span>
                      <span className="da-stat-value" style={{ color: s.color }}>{s.value}</span>
                      <span className="da-stat-label">{s.label}</span>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px', marginTop: '8px' }}>
                {[
                  { label: 'Ir a Usuarios', desc: 'Gestionar y administrar usuarios', icon: '👥', tab: 'usuarios', color: '#008000' },
                  { label: 'Ver Ofertas', desc: 'Listar todas las vacantes publicadas', icon: '📋', tab: 'ofertas', color: '#2563eb' },
                  { label: `Reportes ${noLeidos > 0 ? `(${noLeidos} nuevos)` : ''}`, desc: 'Mensajes de soporte de usuarios', icon: '🔔', tab: 'reportes', color: '#dc2626' },
                ].map((q, i) => (
                  <button key={i} className="da-quick-card" onClick={() => setActiveTab(q.tab)} style={{ borderLeft: `4px solid ${q.color}` }}>
                    <span style={{ fontSize: '1.8rem' }}>{q.icon}</span>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1a1a2e', margin: '0 0 2px' }}>{q.label}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>{q.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── USUARIOS ── */}
          {activeTab === 'usuarios' && (
            <div>
              <div className="da-page-title"><h1>Usuarios ({totalU})</h1><p className="da-page-sub">Gestión completa de usuarios</p></div>
              <div className="da-section">
                <div className="da-toolbar">
                  <div className="da-toolbar-right" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <div className="da-search-wrap">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        <input type="text" className="da-search" placeholder="Buscar..." value={buscarU} onChange={(e) => { setBuscarU(e.target.value); setPaginaU(1); }} />
                      </div>
                      <select className="da-filter-select" value={filtroRol} onChange={(e) => { setFiltroRol(e.target.value); setPaginaU(1); }}>
                        <option value="">Todos los roles</option>
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                    <button className="da-add-btn" onClick={abrirCrear}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                      Agregar Usuario
                    </button>
                  </div>
                </div>
                <div className="da-table-wrap">
                  <table className="da-table">
                    <thead><tr><th>Usuario</th><th>Celular</th><th>Correo</th><th>Rol</th><th>Barrio</th><th>Registro</th><th>Post.</th><th>Vac.</th><th>Acciones</th></tr></thead>
                    <tbody>
                      {cargandoU ? <tr><td colSpan={9} style={{ textAlign:'center', padding:'32px', color:'#9ca3af' }}>Cargando...</td></tr>
                      : usuarios.length === 0 ? <tr><td colSpan={9} style={{ textAlign:'center', padding:'32px', color:'#9ca3af' }}>No hay usuarios</td></tr>
                      : usuarios.map(u => {
                        const rc = rolColor[u.rol] || rolColor.Buscador;
                        return (
                          <tr key={u.id_usuario} className="da-tr">
                          <td><div className="da-user-cell"><div className="da-avatar-sm" style={{ background: rc.color, overflow:'hidden', padding:0 }}>{u.foto_perfil ? <img src={u.foto_perfil} alt="Foto" style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : (u.nombre_completo?.[0]||'U').toUpperCase()}</div><span className="da-nombre">{u.nombre_completo}</span></div></td>
                            <td className="da-td-mono">+57 {u.celular}</td>
                            <td className="da-td-gray">{u.correo_electronico||'—'}</td>
                            <td><span className="da-rol-badge" style={{ background: rc.bg, color: rc.color, border: `1px solid ${rc.border}` }}>{u.rol}</span></td>
                            <td className="da-td-gray">{u.barrio_vereda||'—'}</td>
                            <td className="da-td-gray">{u.fecha_registro ? new Date(u.fecha_registro).toLocaleDateString('es-CO') : '—'}</td>
                            <td className="da-td-center">{u.total_postulaciones||0}</td>
                            <td className="da-td-center">{u.total_vacantes||0}</td>
                            <td><div className="da-actions">
                              <button className="da-btn-edit" onClick={() => abrirEditar(u)}>✏️</button>
                              <button className="da-btn-delete" onClick={() => { setUsuarioSel(u); setModal('confirmarEliminar'); }} disabled={u.id_usuario === admin?.id_usuario}>🗑</button>
                            </div></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {totalPaginasU > 1 && <div className="da-pagination"><button className="da-page-btn" onClick={() => setPaginaU(p => Math.max(1,p-1))} disabled={paginaU===1}>← Anterior</button><span className="da-page-info">Página {paginaU} de {totalPaginasU}</span><button className="da-page-btn" onClick={() => setPaginaU(p => Math.min(totalPaginasU,p+1))} disabled={paginaU===totalPaginasU}>Siguiente →</button></div>}
              </div>
            </div>
          )}

          {/* ── OFERTAS ── */}
          {activeTab === 'ofertas' && (
            <div>
              <div className="da-page-title"><h1>Ofertas de Empleo ({totalV})</h1><p className="da-page-sub">Todas las vacantes publicadas en PiendaEmpleo</p></div>
              <div className="da-section">
                <div className="da-toolbar">
                  <div className="da-toolbar-right" style={{ width: '100%' }}>
                    <div className="da-search-wrap">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                      <input type="text" className="da-search" placeholder="Buscar vacante, negocio, zona..." value={buscarV} onChange={(e) => { setBuscarV(e.target.value); setPaginaV(1); }} />
                    </div>
                    <select className="da-filter-select" value={filtroActiva} onChange={(e) => { setFiltroActiva(e.target.value); setPaginaV(1); }}>
                      <option value="">Todas</option>
                      <option value="true">Solo activas</option>
                      <option value="false">Solo inactivas</option>
                    </select>
                  </div>
                </div>
                <div className="da-table-wrap">
                  <table className="da-table">
                    <thead><tr><th>Vacante</th><th>Negocio</th><th>Zona</th><th>Empleador</th><th>Estado</th><th>Urgente</th><th>Cupos</th><th>Postulados</th><th>Fecha</th></tr></thead>
                    <tbody>
                      {cargandoV ? <tr><td colSpan={9} style={{ textAlign:'center', padding:'32px', color:'#9ca3af' }}>Cargando...</td></tr>
                      : vacantes.length === 0 ? <tr><td colSpan={9} style={{ textAlign:'center', padding:'32px', color:'#9ca3af' }}>No hay vacantes</td></tr>
                      : vacantes.map(v => (
                        <tr key={v.id_vacante} className="da-tr">
                          <td><span className="da-nombre">{v.titulo_empleo}</span></td>
                          <td className="da-td-gray">{v.nombre_negocio}</td>
                          <td className="da-td-gray">{v.sector_zona}</td>
                          <td className="da-td-gray">{v.nombre_completo}<br /><span style={{ fontSize:'0.7rem', color:'#9ca3af' }}>{v.celular}</span></td>
                          <td><span style={{ background: v.activa ? '#f0fdf4' : '#f3f4f6', color: v.activa ? '#008000' : '#6b7280', fontSize:'0.72rem', fontWeight:700, padding:'3px 8px', borderRadius:'20px' }}>{v.activa ? 'Activa' : 'Inactiva'}</span></td>
                          <td style={{ textAlign:'center' }}>{v.es_urgente ? '🔴' : '—'}</td>
                          <td className="da-td-center">{v.cupos_disponibles}</td>
                          <td className="da-td-center">{v.total_postulados}</td>
                          <td className="da-td-gray">{v.fecha_publicacion ? new Date(v.fecha_publicacion).toLocaleDateString('es-CO') : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {totalPaginasV > 1 && <div className="da-pagination"><button className="da-page-btn" onClick={() => setPaginaV(p => Math.max(1,p-1))} disabled={paginaV===1}>← Anterior</button><span className="da-page-info">Página {paginaV} de {totalPaginasV}</span><button className="da-page-btn" onClick={() => setPaginaV(p => Math.min(totalPaginasV,p+1))} disabled={paginaV===totalPaginasV}>Siguiente →</button></div>}
              </div>
            </div>
          )}

          {/* ── REPORTES ── */}
          {activeTab === 'reportes' && (
            <div style={{ display: 'flex', gap: '16px', height: 'calc(100vh - 130px)' }}>
              {/* List */}
              <div className="da-section" style={{ width: reporteAbierto ? '340px' : '100%', flexShrink: 0, display:'flex', flexDirection:'column', overflow:'hidden' }}>
                <div style={{ padding:'16px 18px', borderBottom:'1px solid #f3f4f6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <h2 style={{ margin:0, fontSize:'0.95rem', fontWeight:700, color:'#1a1a2e' }}>Reportes de Soporte ({totalR})</h2>
                  <button style={{ fontSize:'0.75rem', color:'#008000', background:'none', border:'none', cursor:'pointer' }} onClick={cargarReportes}>↻</button>
                </div>
                <div style={{ flex:1, overflowY:'auto' }}>
                  {cargandoR ? <p style={{ textAlign:'center', color:'#9ca3af', padding:'32px' }}>Cargando...</p>
                  : reportes.length === 0 ? <p style={{ textAlign:'center', color:'#9ca3af', padding:'32px' }}>No hay reportes</p>
                  : reportes.map(r => {
                    const ec = estadoColor[r.estado] || estadoColor.pendiente;
                    return (
                      <button key={r.id_reporte} onClick={() => marcarReporteLeido(r)}
                        style={{ width:'100%', padding:'14px 18px', background: reporteAbierto?.id_reporte === r.id_reporte ? '#f0fdf4' : (r.leido ? 'transparent' : '#fffbeb'), border:'none', borderBottom:'1px solid #f3f4f6', borderLeft: reporteAbierto?.id_reporte === r.id_reporte ? '3px solid #008000' : '3px solid transparent', cursor:'pointer', textAlign:'left', fontFamily:'Inter,sans-serif' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'4px' }}>
                          <span style={{ fontWeight:700, fontSize:'0.82rem', color:'#1a1a2e' }}>{r.asunto}</span>
                          {!r.leido && <span style={{ background:'#dc2626', color:'#fff', fontSize:'0.6rem', fontWeight:700, padding:'1px 6px', borderRadius:'20px', flexShrink:0 }}>Nuevo</span>}
                        </div>
                        <p style={{ margin:'0 0 4px', fontSize:'0.72rem', color:'#6b7280' }}>{r.nombre_completo} · {r.rol}</p>
                        <div style={{ display:'flex', justifyContent:'space-between' }}>
                          <span style={{ background: ec.bg, color: ec.color, fontSize:'0.65rem', fontWeight:700, padding:'2px 6px', borderRadius:'20px' }}>{r.estado}</span>
                          <span style={{ fontSize:'0.65rem', color:'#9ca3af' }}>{new Date(r.creado_en).toLocaleDateString('es-CO')}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detail */}
              {reporteAbierto && (
                <div className="da-section" style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
                  <div style={{ padding:'16px 18px', borderBottom:'1px solid #f3f4f6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <h2 style={{ margin:0, fontSize:'0.95rem', fontWeight:700, color:'#1a1a2e' }}>{reporteAbierto.asunto}</h2>
                    <button onClick={() => setReporteAbierto(null)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'1.1rem', color:'#6b7280' }}>✕</button>
                  </div>
                  <div style={{ flex:1, overflowY:'auto', padding:'20px' }}>
                    <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginBottom:'16px' }}>
                      <span style={{ background:'#f3f4f6', color:'#374151', fontSize:'0.75rem', padding:'3px 8px', borderRadius:'20px' }}>{reporteAbierto.tipo}</span>
                      <span style={{ background: estadoColor[reporteAbierto.estado]?.bg || '#fef3c7', color: estadoColor[reporteAbierto.estado]?.color || '#d97706', fontSize:'0.75rem', fontWeight:700, padding:'3px 8px', borderRadius:'20px' }}>{reporteAbierto.estado}</span>
                      <span style={{ background:'#eff6ff', color:'#2563eb', fontSize:'0.75rem', padding:'3px 8px', borderRadius:'20px' }}>{reporteAbierto.rol}</span>
                    </div>
                    <div style={{ background:'#f9fafb', borderRadius:'10px', padding:'16px', marginBottom:'16px', border:'1px solid #e5e7eb' }}>
                      <p style={{ fontWeight:700, fontSize:'0.82rem', color:'#1a1a2e', margin:'0 0 4px' }}>{reporteAbierto.nombre_completo}</p>
                      <p style={{ fontSize:'0.75rem', color:'#6b7280', margin:'0 0 2px' }}>📱 +57 {reporteAbierto.celular}</p>
                      {reporteAbierto.correo_electronico && <p style={{ fontSize:'0.75rem', color:'#6b7280', margin:0 }}>✉️ {reporteAbierto.correo_electronico}</p>}
                    </div>
                    <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:'10px', padding:'16px', marginBottom:'20px' }}>
                      <p style={{ fontSize:'0.85rem', color:'#374151', lineHeight:1.7, margin:0, whiteSpace:'pre-wrap' }}>{reporteAbierto.descripcion}</p>
                    </div>
                    <p style={{ fontSize:'0.72rem', color:'#9ca3af' }}>Enviado: {new Date(reporteAbierto.creado_en).toLocaleString('es-CO')}</p>
                  </div>
                  <div style={{ padding:'14px 18px', borderTop:'1px solid #f3f4f6' }}>
                    <div style={{ marginBottom:'8px' }}>
                      <textarea
                        rows={2}
                        placeholder="Respuesta al usuario (opcional — llegará vía Mensajes)..."
                        value={respuestaReporte}
                        onChange={e => setRespuestaReporte(e.target.value)}
                        style={{ width:'100%', padding:'8px 12px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'0.8rem', fontFamily:'Inter,sans-serif', outline:'none', resize:'vertical', marginBottom:'8px' }}
                      />
                    </div>
                    <div style={{ display:'flex', gap:'8px' }}>
                    {['pendiente','en_revision','resuelto'].map(est => (
                      <button key={est} onClick={() => cambiarEstadoReporte(reporteAbierto.id_reporte, est)}
                        style={{ flex:1, padding:'8px', fontSize:'0.75rem', fontWeight:700, border:`1.5px solid ${reporteAbierto.estado===est ? estadoColor[est]?.color : '#e5e7eb'}`, borderRadius:'8px', cursor:'pointer', background: reporteAbierto.estado===est ? estadoColor[est]?.bg : 'transparent', color: reporteAbierto.estado===est ? estadoColor[est]?.color : '#6b7280', fontFamily:'Inter,sans-serif' }}>
                        {est === 'pendiente' ? '⏳ Pendiente' : est === 'en_revision' ? '🔍 En revisión' : '✅ Resuelto'}
                      </button>
                    ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── MODAL Crear/Editar usuario ── */}
      {(modal === 'crear' || modal === 'editar') && (
        <div className="da-overlay" onClick={() => setModal(null)}>
          <div className="da-modal" onClick={e => e.stopPropagation()}>
            <div className="da-modal-header">
              <h2 className="da-modal-title">{modal==='crear' ? '➕ Nuevo Usuario' : '✏️ Editar Usuario'}</h2>
              <button className="da-modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="da-modal-body">
              {[{key:'nombre_completo',label:'Nombre Completo *',ph:'Juan Pérez'},{key:'celular',label:'Celular *',ph:'3XXXXXXXXX',dis:modal==='editar'},{key:'correo_electronico',label:'Correo',ph:'juan@correo.com'},{key:'barrio_vereda',label:'Barrio/Vereda',ph:'Barrio Centro'},{key:'direccion_residencia',label:'Dirección',ph:'Carrera 4 # 10-20'}].map(f=>(
                <div key={f.key} className="da-form-field">
                  <label className="da-form-label">{f.label}</label>
                  <input type="text" className="da-form-input" placeholder={f.ph} value={form[f.key]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))} disabled={f.dis} />
                </div>
              ))}
              <div className="da-form-field">
                <label className="da-form-label">{modal==='crear'?'Contraseña *':'Nueva contraseña (vacío = no cambia)'}</label>
                <input type="password" className="da-form-input" placeholder="Mínimo 6 caracteres" value={form.contrasena} onChange={e=>setForm(p=>({...p,contrasena:e.target.value}))} />
              </div>
              <div className="da-form-field">
                <label className="da-form-label">Rol *</label>
                <div className="da-rol-options">
                  {ROLES.map(r=>{const rc=rolColor[r];return(<button key={r} type="button" className={'da-rol-option'+(form.rol===r?' da-rol-selected':'')} style={form.rol===r?{background:rc.bg,color:rc.color,border:`2px solid ${rc.color}`}:{}} onClick={()=>setForm(p=>({...p,rol:r}))}>{r==='Buscador'?'🔍':r==='Comerciante'?'🏪':'🛡️'} {r}</button>);})}
                </div>
              </div>
              {formError && <p className="da-form-error">{formError}</p>}
            </div>
            <div className="da-modal-footer">
              <button className="da-btn-cancel" onClick={()=>setModal(null)}>Cancelar</button>
              <button className="da-btn-save" onClick={handleGuardar} disabled={guardando}>{guardando?'Guardando...':(modal==='crear'?'Crear Usuario':'Guardar Cambios')}</button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL Confirmar eliminar ── */}
      {modal === 'confirmarEliminar' && usuarioSel && (
        <div className="da-overlay" onClick={()=>setModal(null)}>
          <div className="da-modal da-modal-sm" onClick={e=>e.stopPropagation()}>
            <div className="da-modal-header"><h2 className="da-modal-title">🗑 Eliminar Usuario</h2><button className="da-modal-close" onClick={()=>setModal(null)}>✕</button></div>
            <div className="da-modal-body" style={{textAlign:'center',padding:'24px 20px'}}>
              <div style={{fontSize:'3rem',marginBottom:'12px'}}>⚠️</div>
              <p style={{fontSize:'0.95rem',color:'#374151',marginBottom:'8px'}}>¿Seguro que deseas eliminar a:</p>
              <p style={{fontWeight:800,fontSize:'1.1rem',color:'#1a1a2e',marginBottom:'4px'}}>{usuarioSel.nombre_completo}</p>
              <p style={{fontSize:'0.82rem',color:'#6b7280'}}>{usuarioSel.rol} · {usuarioSel.celular}</p>
              <p style={{fontSize:'0.78rem',color:'#dc2626',marginTop:'12px',background:'#fef2f2',padding:'8px',borderRadius:'8px'}}>Esta acción es permanente.</p>
            </div>
            <div className="da-modal-footer">
              <button className="da-btn-cancel" onClick={()=>setModal(null)}>Cancelar</button>
              <button className="da-btn-delete-confirm" onClick={handleEliminar} disabled={guardando}>{guardando?'Eliminando...':'Sí, Eliminar'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast-overlay" onClick={()=>setToast(null)}>
          <div className="toast-card" onClick={e=>e.stopPropagation()}>
            <div className={'toast-icon '+(toast.tipo==='exito'?'toast-icon-success':'toast-icon-error')}>{toast.tipo==='exito'?'✅':'❌'}</div>
            <h3 className="toast-title">{toast.titulo}</h3>
            <p className="toast-msg">{toast.mensaje}</p>
            <button className={'toast-btn '+(toast.tipo==='exito'?'toast-btn-success':'toast-btn-error')} onClick={()=>setToast(null)}>Entendido</button>
          </div>
        </div>
      )}
    </div>
  );
}
