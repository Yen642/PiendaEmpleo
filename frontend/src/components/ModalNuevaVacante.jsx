import React, { useState } from 'react';
import { vacantesService } from '../services/api';
import './ModalNuevaVacante.css';

const ModalNuevaVacante = ({ onClose, onExito, onError }) => {
  const [form, setForm] = useState({
    titulo_empleo: '',
    nombre_negocio: '',
    descripcion: '',
    sector_zona: '',
    es_urgente: false,
    cupos_disponibles: 1,
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.titulo_empleo.trim()) return setError('El título del empleo es obligatorio.');
    if (!form.nombre_negocio.trim()) return setError('El nombre del negocio es obligatorio.');
    if (!form.sector_zona.trim()) return setError('El sector/zona es obligatorio.');

    setCargando(true);
    setError('');
    try {
      const { data } = await vacantesService.crear(form);
      onExito(data.vacante);
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al publicar la vacante. Intenta de nuevo.';
      setError(msg);
      // Also propagate as toast if parent wants it
      if (onError) onError(msg);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">Publicar Nueva Vacante</h2>
          <button className="modal-close" onClick={onClose} aria-label="Cerrar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="modal-alert modal-alert-error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        {/* Form */}
        <form className="modal-form" onSubmit={handleSubmit} noValidate>

          {/* Título del empleo */}
          <div className="modal-field">
            <label className="modal-label">
              Titulo del Empleo <span className="modal-required">*</span>
            </label>
            <input
              type="text"
              name="titulo_empleo"
              className="modal-input"
              placeholder="Ej: Mecanico de Motos"
              value={form.titulo_empleo}
              onChange={handleChange}
              disabled={cargando}
              maxLength={100}
            />
          </div>

          {/* Nombre del negocio */}
          <div className="modal-field">
            <label className="modal-label">
              Nombre del Negocio <span className="modal-required">*</span>
            </label>
            <input
              type="text"
              name="nombre_negocio"
              className="modal-input"
              placeholder="Ej: Taller El Rayo"
              value={form.nombre_negocio}
              onChange={handleChange}
              disabled={cargando}
              maxLength={150}
            />
          </div>

          {/* Sector / Zona */}
          <div className="modal-field">
            <label className="modal-label">
              Sector / Zona <span className="modal-required">*</span>
            </label>
            <input
              type="text"
              name="sector_zona"
              className="modal-input"
              placeholder="Ej: Sector La Estacion, Barrio Centro"
              value={form.sector_zona}
              onChange={handleChange}
              disabled={cargando}
              maxLength={100}
            />
          </div>

          {/* Descripción */}
          <div className="modal-field">
            <label className="modal-label">Descripcion</label>
            <textarea
              name="descripcion"
              className="modal-input modal-textarea"
              placeholder="Describe el trabajo, requisitos, horario..."
              value={form.descripcion}
              onChange={handleChange}
              disabled={cargando}
              rows={3}
              maxLength={500}
            />
          </div>

          {/* Cupos + Urgente row */}
          <div className="modal-row-2">
            <div className="modal-field">
              <label className="modal-label">Cupos Disponibles</label>
              <input
                type="number"
                name="cupos_disponibles"
                className="modal-input"
                min={1}
                max={99}
                value={form.cupos_disponibles}
                onChange={handleChange}
                disabled={cargando}
              />
            </div>

            <div className="modal-field modal-field-toggle">
              <label className="modal-label">Para empezar hoy</label>
              <label className="modal-toggle-label">
                <input
                  type="checkbox"
                  name="es_urgente"
                  checked={form.es_urgente}
                  onChange={handleChange}
                  disabled={cargando}
                  className="modal-toggle-input"
                />
                <span className={'modal-toggle' + (form.es_urgente ? ' modal-toggle-on' : '')}>
                  <span className="modal-toggle-thumb" />
                </span>
                <span className={'modal-toggle-text' + (form.es_urgente ? ' modal-toggle-text-on' : '')}>
                  {form.es_urgente ? 'Urgente' : 'Normal'}
                </span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="modal-btn-cancel"
              onClick={onClose}
              disabled={cargando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="modal-btn-submit"
              disabled={cargando}
            >
              {cargando ? (
                <span className="modal-btn-loading">
                  <span className="modal-spinner" />
                  Publicando...
                </span>
              ) : 'Publicar Vacante'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalNuevaVacante;
