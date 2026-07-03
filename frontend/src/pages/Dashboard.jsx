import React from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const usuarioRaw = localStorage.getItem('usuario');
  const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <img src="/src/img/logo.png" alt="Logo PiendaEmpleo" style={{ width: '80px', height: 'auto' }} />
          <h1 style={styles.title}>PiendaEmpleo</h1>
          <p style={styles.subtitle}>Tu red de conexion laboral en Piendamo</p>
        </div>

        <div style={styles.welcomeBox}>
          <div style={styles.avatar}>
            {usuario?.nombre_completo?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <p style={styles.welcomeText}>Bienvenido/a,</p>
            <h2 style={styles.userName}>
              {usuario?.nombre_completo || 'Usuario'}
            </h2>
            <span style={styles.rolBadge}>
              {usuario?.rol === 'Comerciante' ? 'Comerciante' : 'Buscador de empleo'}
            </span>
          </div>
        </div>

        <div style={styles.infoGrid}>
          <div style={styles.infoItem}>
            <span style={styles.infoIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
                <line x1="12" y1="18" x2="12.01" y2="18"/>
              </svg>
            </span>
            <div>
              <p style={styles.infoLabel}>Celular</p>
              <p style={styles.infoValue}>{usuario?.celular || '-'}</p>
            </div>
          </div>
          {usuario?.correo_electronico && (
            <div style={styles.infoItem}>
              <span style={styles.infoIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </span>
              <div>
                <p style={styles.infoLabel}>Correo</p>
                <p style={styles.infoValue}>{usuario.correo_electronico}</p>
              </div>
            </div>
          )}
        </div>

        <div style={styles.comingSoon}>
          <div style={styles.comingSoonIcon}>🚀</div>
          <h3 style={styles.comingSoonTitle}>Proximas funciones</h3>
          <ul style={styles.featureList}>
            <li>Explorar vacantes cerca de ti</li>
            <li>Publicar ofertas de empleo</li>
            <li>Chat inteligente con empleadores</li>
            <li>Perfil con habilidades y experiencia</li>
          </ul>
        </div>

        <button onClick={handleLogout} style={styles.logoutBtn}>
          Cerrar sesion
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f0f2f5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
  },
  card: {
    background: '#ffffff',
    borderRadius: '20px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.10)',
    padding: '32px 28px',
    width: '100%',
    maxWidth: '440px',
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    marginBottom: '24px',
    paddingBottom: '20px',
    borderBottom: '1px solid #f3f4f6',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: '#1a1a2e',
    margin: '8px 0 4px',
  },
  subtitle: {
    fontSize: '0.8rem',
    color: '#6b7280',
  },
  welcomeBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    background: '#fff8f4',
    border: '1.5px solid #ffe0c2',
    borderRadius: '14px',
    padding: '16px',
    marginBottom: '20px',
  },
  avatar: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    background: '#008000',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.4rem',
    fontWeight: 800,
    flexShrink: 0,
  },
  welcomeText: {
    fontSize: '0.78rem',
    color: '#9ca3af',
    marginBottom: '2px',
  },
  userName: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#1a1a2e',
    marginBottom: '6px',
  },
  rolBadge: {
    display: 'inline-block',
    background: '#008000',
    color: '#fff',
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '3px 10px',
    borderRadius: '20px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  infoGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '20px',
  },
  infoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: '#f9fafb',
    borderRadius: '10px',
    padding: '12px 14px',
    border: '1px solid #f3f4f6',
  },
  infoIcon: {
    color: '#008000',
    flexShrink: 0,
  },
  infoLabel: {
    fontSize: '0.72rem',
    color: '#9ca3af',
    fontWeight: 500,
    marginBottom: '2px',
  },
  infoValue: {
    fontSize: '0.875rem',
    color: '#1a1a2e',
    fontWeight: 600,
  },
  comingSoon: {
    background: '#f9fafb',
    border: '1px dashed #d1d5db',
    borderRadius: '14px',
    padding: '20px',
    textAlign: 'center',
    marginBottom: '20px',
  },
  comingSoonIcon: {
    fontSize: '2rem',
    marginBottom: '8px',
  },
  comingSoonTitle: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#374151',
    marginBottom: '12px',
  },
  featureList: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  logoutBtn: {
    width: '100%',
    padding: '13px',
    background: 'transparent',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    color: '#6b7280',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
};

export default Dashboard;
