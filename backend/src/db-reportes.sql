-- =====================================================================
-- TABLA: REPORTES/SOPORTE — PiendaEmpleo
-- =====================================================================

CREATE TABLE IF NOT EXISTS pienda_empleo.reportes (
  id_reporte    SERIAL PRIMARY KEY,
  id_usuario    INT REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE CASCADE,
  asunto        VARCHAR(200) NOT NULL,
  descripcion   TEXT NOT NULL,
  tipo          VARCHAR(50) DEFAULT 'general', -- 'bug', 'queja', 'sugerencia', 'general'
  estado        VARCHAR(20) DEFAULT 'pendiente', -- 'pendiente', 'en_revision', 'resuelto'
  leido         BOOLEAN DEFAULT FALSE,
  creado_en     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agregar columna respuesta si no existe
ALTER TABLE pienda_empleo.reportes ADD COLUMN IF NOT EXISTS respuesta TEXT;

CREATE INDEX IF NOT EXISTS idx_reportes_usuario ON pienda_empleo.reportes(id_usuario);
CREATE INDEX IF NOT EXISTS idx_reportes_estado ON pienda_empleo.reportes(estado);
