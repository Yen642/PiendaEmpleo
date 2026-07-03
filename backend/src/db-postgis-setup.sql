-- =====================================================================
-- SCRIPT: Habilitar PostGIS en PostgreSQL para PiendaEmpleo
-- EJECUTAR como superusuario (postgres) en la base de datos correcta
-- =====================================================================

-- 1. Habilitar la extension PostGIS (necesita superusuario)
CREATE EXTENSION IF NOT EXISTS postgis;

-- Verificar que PostGIS fue instalado correctamente:
-- SELECT PostGIS_version();

-- 2. Si coordenadas_local tiene NOT NULL y aun no tienes GPS,
--    puedes hacerla opcional temporalmente:
ALTER TABLE pienda_empleo.vacantes 
ALTER COLUMN coordenadas_local DROP NOT NULL;

-- 3. Verificar que la funcion ST_MakePoint funciona:
-- SELECT ST_AsText(ST_SetSRID(ST_MakePoint(-76.5267, 2.6269), 4326));

-- =====================================================================
-- NOTAS:
-- - PostGIS debe instalarse a nivel de BASE DE DATOS, no de esquema
-- - En Supabase: ya viene preinstalado
-- - En PostgreSQL local: instala postgis con:
--     Linux:   sudo apt install postgresql-15-postgis-3
--     Mac:     brew install postgis
--     Windows: usar el Stack Builder del instalador de PostgreSQL
-- =====================================================================
