-- =====================================================================
-- FOTO DE PERFIL — PiendaEmpleo
-- Ejecutar en PostgreSQL
-- =====================================================================

-- Agregar columna foto_perfil a la tabla perfiles
ALTER TABLE pienda_empleo.perfiles
ADD COLUMN IF NOT EXISTS foto_perfil VARCHAR(500);
