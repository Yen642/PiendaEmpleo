import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const usuarioRaw = localStorage.getItem('usuario');
  const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;

  const irAlPanel = () => {
    if (!token || !usuario) return navigate('/login');
    if (usuario.rol === 'Administrador') return navigate('/admin');
    if (usuario.rol === 'Comerciante') return navigate('/comerciante');
    navigate('/buscador');
  };

  return (
    <div className="lp-wrapper">

      {/* ── NAV ── */}
      <nav className="lp-nav">
        <div className="lp-nav-left">
          <img src="/src/img/logo.png" alt="PiendaEmpleo" className="lp-nav-logo" />
          <span className="lp-nav-brand">PiendaEmpleo</span>
        </div>
        <div className="lp-nav-right">
          {token && usuario ? (
            <button className="lp-btn-primary" onClick={irAlPanel}>
              Ir al Panel →
            </button>
          ) : (
            <>
              <Link to="/login" className="lp-btn-ghost">Iniciar Sesión</Link>
              <Link to="/registro" className="lp-btn-primary">Registrarse</Link>
            </>
          )}
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="lp-hero">
        <div className="lp-hero-content">
          <span className="lp-hero-badge">🌿 Piendamó, Cauca — Colombia</span>
          <h1 className="lp-hero-title">
            Conectamos talento local con<br />
            <span className="lp-hero-highlight">oportunidades reales</span>
          </h1>
          <p className="lp-hero-sub">
            PiendaEmpleo es la primera red de conexión laboral del municipio de Piendamó.
            Facilitamos el encuentro entre personas que buscan empleo y los comerciantes
            que necesitan talento local.
          </p>
          <div className="lp-hero-ctas">
            <Link to="/registro?rol=Buscador" className="lp-cta-buscar">
              🔍 Busco Empleo
            </Link>
            <Link to="/registro?rol=Comerciante" className="lp-cta-ofrecer">
              🏪 Ofrezco Empleo
            </Link>
          </div>
          <p className="lp-hero-note">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="lp-link">Inicia sesión aquí</Link>
          </p>
        </div>
        <div className="lp-hero-visual">
          <div className="lp-map-card">
            <img src="/src/img/logo.png" alt="Mapa Piendamó" className="lp-map-img" />
            <div className="lp-map-label">
              <span className="lp-map-dot" />
              Piendamó, Cauca
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="lp-stats">
        {[
          { num: '100%', label: 'Local', desc: 'Conectamos a personas del municipio' },
          { num: '2', label: 'Roles', desc: 'Buscadores de empleo y comerciantes' },
          { num: '0', label: 'Costo', desc: 'Plataforma completamente gratuita' },
        ].map((s, i) => (
          <div key={i} className="lp-stat">
            <span className="lp-stat-num">{s.num}</span>
            <span className="lp-stat-label">{s.label}</span>
            <span className="lp-stat-desc">{s.desc}</span>
          </div>
        ))}
      </section>

      {/* ── MISIÓN Y VISIÓN ── */}
      <section className="lp-mv">
        <div className="lp-mv-card lp-mv-mision">
          <div className="lp-mv-icon">🎯</div>
          <h2 className="lp-mv-title">Nuestra Misión</h2>
          <p className="lp-mv-text">
            Facilitar la inclusión laboral en el municipio de Piendamó mediante una plataforma
            digital accesible que conecte a solicitantes de empleo con comerciantes locales,
            promoviendo el desarrollo económico y el fortalecimiento del tejido productivo
            de nuestra comunidad.
          </p>
        </div>
        <div className="lp-mv-card lp-mv-vision">
          <div className="lp-mv-icon">🔭</div>
          <h2 className="lp-mv-title">Nuestra Visión</h2>
          <p className="lp-mv-text">
            Ser la plataforma de empleo local de referencia en el Cauca, reconocida por
            transformar la manera en que las comunidades rurales y urbanas acceden a
            oportunidades de trabajo digno, impulsando la prosperidad local a través
            de la tecnología y la innovación social.
          </p>
        </div>
      </section>

      {/* ── CÓMO FUNCIONA ── */}
      <section className="lp-how">
        <h2 className="lp-section-title">¿Cómo funciona?</h2>
        <p className="lp-section-sub">Simple, rápido y completamente gratuito</p>
        <div className="lp-how-grid">
          {[
            {
              step: '01', icon: '📝', title: 'Regístrate',
              desc: 'Crea tu cuenta como buscador de empleo o como comerciante con tu número de celular.',
              color: '#008000',
            },
            {
              step: '02', icon: '🔍', title: 'Explora',
              desc: 'Encuentra vacantes activas en tu zona o publica las oportunidades de tu negocio.',
              color: '#2563eb',
            },
            {
              step: '03', icon: '📨', title: 'Conéctate',
              desc: 'Postúlate a las vacantes o invita candidatos directamente por la plataforma.',
              color: '#d97706',
            },
            {
              step: '04', icon: '🤝', title: 'Trabaja',
              desc: 'Inicia tu nueva etapa laboral y sigue construyendo el Piendamó que queremos.',
              color: '#7c3aed',
            },
          ].map((h, i) => (
            <div key={i} className="lp-how-card">
              <div className="lp-how-step" style={{ color: h.color }}>Paso {h.step}</div>
              <div className="lp-how-icon">{h.icon}</div>
              <h3 className="lp-how-title">{h.title}</h3>
              <p className="lp-how-desc">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CARACTERÍSTICAS ── */}
      <section className="lp-features">
        <h2 className="lp-section-title">Todo lo que necesitas</h2>
        <div className="lp-features-grid">
          {[
            { icon: '📍', title: 'Geolocalización local', desc: 'Vacantes cercanas a tu barrio o vereda en Piendamó.' },
            { icon: '💬', title: 'Mensajería integrada', desc: 'Comunícate directamente con comerciantes o candidatos.' },
            { icon: '📋', title: 'Hoja de vida digital', desc: 'Crea tu perfil con habilidades y experiencia laboral.' },
            { icon: '🏪', title: 'Perfil de negocio', desc: 'Muestra tu comercio y atrae al mejor talento local.' },
            { icon: '⭐', title: 'Matching inteligente', desc: 'Sugerencias de candidatos basadas en habilidades y disponibilidad.' },
            { icon: '🛡️', title: 'Soporte 24/7', desc: 'Reporta problemas o consultas al equipo de PiendaEmpleo.' },
          ].map((f, i) => (
            <div key={i} className="lp-feature-card">
              <span className="lp-feature-icon">{f.icon}</span>
              <h3 className="lp-feature-title">{f.title}</h3>
              <p className="lp-feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA FINAL ── */}
      <section className="lp-cta-section">
        <div className="lp-cta-inner">
          <h2 className="lp-cta-title">¿Listo para empezar?</h2>
          <p className="lp-cta-sub">Únete a la comunidad laboral de Piendamó — es gratis</p>
          <div className="lp-hero-ctas">
            <Link to="/registro" className="lp-cta-buscar">
              Crear cuenta gratis →
            </Link>
            <Link to="/login" className="lp-cta-login-white">
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <div className="lp-footer-brand">
            <img src="/src/img/logo.png" alt="Logo" className="lp-footer-logo" />
            <span>PiendaEmpleo</span>
          </div>
          <p className="lp-footer-text">
            © 2026 PiendaEmpleo · Tu red de conexión laboral en Piendamó, Cauca
          </p>
          <div className="lp-footer-links">
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/registro">Registrarse</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
