import React, { useState, useEffect } from 'react';
import { postulacionesService } from '../services/api';
import './ModalPostulados.css';

const ModalPerfilBuscador = ({ candidato, onClose }) => (
  <div className="mp-overlay" onClick={onClose}>
    <div className="mp-card mp-perfil-card" onClick={(e) => e.stopPropagation()}>
      <div className="mp-header">
        <h2 className="mp-title">Hoja de Vida</h2>
        <button className="mp-close" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Identity */}
      <div className="mp-section">
        <h3 className="mp-section-title">Perfil de Identidad</h3>
        <div className="mp-perfil-row">
          <div className="mp-avatar">{(candidato.nombre_completo?.[0] || 'U').toUpperCase()}</div>
          <div className="mp-info">
            <p className="mp-nombre">{candidato.nombre_completo}</p>
            {candidato.barrio_vereda && (
              <p className="mp-meta">Barrio/Vereda: <strong>{candidato.barrio_vereda}</strong></p>
            )}
            {candidato.direccion_residencia && (
              <p className="mp-meta">Dirección: {candidato.direccion_residencia}</p>
            )}
            {candidato.disponibilidad && (
              <span className="mp-disp-badge">{candidato.disponibilidad}</span>
            )}
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="mp-section">
        <h3 className="mp-section-title">Contacto</h3>
        <div className="mp-contact-row">
          <span>📱</span>
          <span>{candidato.celular ? `+57 ${candidato.celular}` : 'No registrado'}</span>
        </div>
        {candidato.correo_electronico && (
          <div className="mp-contact-row">
            <span>✉️</span>
            <span>{candidato.correo_electronico}</span>
          </div>
        )}
      </div>

      {/* Habilidades */}
      {candidato.habilidades && candidato.habilidades.length > 0 && (
        <div className="mp-section">
          <h3 className="mp-section-title">Mapa de Competencias</h3>
          <div className="mp-tags-row">
            {candidato.habilidades.map((h, i) => (
              <span key={i} className="mp-habilidad-tag">{h.nombre}</span>
            ))}
          </div>
        </div>
      )}

      {/* Experiencia */}
      {candidato.experiencia && candidato.experiencia.length > 0 && (
        <div className="mp-section">
          <h3 className="mp-section-title">Historial de Experiencia</h3>
          <div className="mp-exp-list">
            {candidato.experiencia.map((exp, i) => (
              <div key={i} className="mp-exp-item">
                <p className="mp-exp-lugar">{exp.lugar}</p>
                <p className="mp-exp-duracion">⏱ {exp.duracion}</p>
                {exp.referencia && <p className="mp-exp-ref">Ref: {exp.referencia}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Estado postulacion */}
      <div className="mp-section">
        <h3 className="mp-section-title">Estado de Postulación</h3>
        <div className="mp-estado-row">
          <span className="mp-estado-badge">{candidato.estado || 'Enviado'}</span>
          <span className="mp-fecha">{
            candidato.fecha_postulacion
              ? new Date(candidato.fecha_postulacion).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
              : 'Reciente'
          }</span>
        </div>
      </div>

      <button className="mp-whatsapp-btn" onClick={() => {
        if (candidato.celular) {
          window.open(`https://wa.me/57${candidato.celular}`, '_blank');
        }
      }}>
        📱 Contactar por WhatsApp
      </button>

      <button className="mp-close-btn" onClick={onClose}>Cerrar</button>
    </div>
  </div>
);

const ModalPostulados = ({ vacante, onClose }) => {
  const [postulados, setPostulados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [perfilAbierto, setPerfilAbierto] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await postulacionesService.porVacante(vacante.id_vacante);
        setPostulados(data.postulaciones);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar postulados.');
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [vacante.id_vacante]);

  const estadoColor = {
    'Enviado':      { color: '#6b7280', bg: '#f3f4f6' },
    'Visto':        { color: '#2563eb', bg: '#eff6ff' },
    'En Selección': { color: '#008000', bg: '#f0fdf4' },
    'Finalizado':   { color: '#15803d', bg: '#f0fdf4' },
  };

  return (
    <>
      <div className="mp-overlay" onClick={onClose}>
        <div className="mp-card" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="mp-header">
            <div>
              <h2 className="mp-title">Postulados</h2>
              <p className="mp-subtitle">{vacante.titulo_empleo}</p>
            </div>
            <button className="mp-close" onClick={onClose}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="mp-body">
            {cargando ? (
              <div className="mp-loading">Cargando postulados...</div>
            ) : error ? (
              <div className="mp-error">{error}</div>
            ) : postulados.length === 0 ? (
              <div className="mp-empty">
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👥</div>
                <p>Nadie se ha postulado a esta vacante aún.</p>
              </div>
            ) : (
              <div className="mp-list">
                <p className="mp-count">{postulados.length} candidato{postulados.length !== 1 ? 's' : ''}</p>
                {postulados.map((p) => {
                  const cfg = estadoColor[p.estado] || estadoColor['Enviado'];
                  return (
                    <div key={p.id_postulacion} className="mp-candidato-card">
                      <div className="mp-candidato-row">
                        <div className="mp-candidato-avatar">
                          {(p.nombre_completo?.[0] || 'U').toUpperCase()}
                        </div>
                        <div className="mp-candidato-info">
                          <p className="mp-candidato-nombre">{p.nombre_completo}</p>
                          {p.barrio_vereda && (
                            <p className="mp-candidato-meta">{p.barrio_vereda}</p>
                          )}
                          <span className="mp-estado-tag" style={{ background: cfg.bg, color: cfg.color }}>
                            {p.estado}
                          </span>
                        </div>
                        <button
                          className="mp-ver-btn"
                          onClick={() => setPerfilAbierto(p)}
                        >
                          Ver Perfil
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile modal */}
      {perfilAbierto && (
        <ModalPerfilBuscador
          candidato={perfilAbierto}
          onClose={() => setPerfilAbierto(null)}
        />
      )}
    </>
  );
};

export default ModalPostulados;
