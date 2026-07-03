-- =====================================================================
-- TABLA: NEGOCIOS — Perfil del comerciante en PiendaEmpleo
-- Ejecutar en PostgreSQL como superusuario
-- =====================================================================

CREATE TABLE IF NOT EXISTS pienda_empleo.negocios (
    id_negocio       SERIAL PRIMARY KEY,
    id_empleador     INT REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE CASCADE UNIQUE,
    nombre_negocio   VARCHAR(150) NOT NULL,
    descripcion      TEXT,
    sector_principal VARCHAR(100),
    direccion        VARCHAR(255),
    barrio_zona      VARCHAR(100),
    celular_negocio  VARCHAR(15),
    sitio_web        VARCHAR(255),
    logo_url         VARCHAR(255),
    fecha_registro   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo           BOOLEAN DEFAULT TRUE
);

-- Índice para búsqueda rápida por empleador
CREATE INDEX IF NOT EXISTS idx_negocios_empleador
ON pienda_empleo.negocios (id_empleador);

-- =====================================================================
-- VISTA: Resumen del negocio con estadísticas
-- =====================================================================
CREATE OR REPLACE VIEW pienda_empleo.v_resumen_negocio AS
SELECT
    n.id_negocio,
    n.id_empleador,
    n.nombre_negocio,
    n.descripcion,
    n.sector_principal,
    n.direccion,
    n.barrio_zona,
    n.celular_negocio,
    n.sitio_web,
    n.logo_url,
    COUNT(DISTINCT v.id_vacante)              AS total_vacantes,
    COUNT(DISTINCT CASE WHEN v.activa THEN v.id_vacante END) AS vacantes_activas,
    COUNT(DISTINCT p.id_postulacion)           AS total_postulados,
    COUNT(DISTINCT p.id_aspirante)             AS candidatos_unicos
FROM pienda_empleo.negocios n
LEFT JOIN pienda_empleo.vacantes v  ON v.id_empleador = n.id_empleador
LEFT JOIN pienda_empleo.postulaciones p ON p.id_vacante = v.id_vacante
GROUP BY n.id_negocio, n.id_empleador, n.nombre_negocio, n.descripcion,
         n.sector_principal, n.direccion, n.barrio_zona, n.celular_negocio,
         n.sitio_web, n.logo_url;
