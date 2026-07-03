-- =====================================================================
-- ESQUEMA COMPLETO — PiendaEmpleo
-- Base de datos: PostgreSQL con PostGIS
-- Esquema: pienda_empleo
-- =====================================================================
-- Orden de ejecución:
--   1. Extensión PostGIS
--   2. Esquema
--   3. Tipos ENUM
--   4. Tablas (en orden de dependencias)
--   5. Índices
--   6. Vistas
--   7. Datos iniciales (admin)
-- =====================================================================


-- ─────────────────────────────────────────────
-- 1. EXTENSIÓN POSTGIS (requiere superusuario)
-- ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS postgis;


-- ─────────────────────────────────────────────
-- 2. ESQUEMA
-- ─────────────────────────────────────────────
CREATE SCHEMA IF NOT EXISTS pienda_empleo;


-- ─────────────────────────────────────────────
-- 3. TIPOS ENUM
-- ─────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_usuario') THEN
    CREATE TYPE pienda_empleo.tipo_usuario AS ENUM (
      'Buscador',
      'Comerciante',
      'Administrador'
    );
  END IF;
END$$;


-- =====================================================================
-- 4. TABLAS
-- =====================================================================


-- ─────────────────────────────────────────────
-- 4.1 USUARIOS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.usuarios (
    id_usuario          SERIAL PRIMARY KEY,
    nombre_completo     VARCHAR(150) NOT NULL,
    celular             VARCHAR(15)  NOT NULL UNIQUE,
    correo_electronico  VARCHAR(150),
    contrasena_hash     VARCHAR(255) NOT NULL,
    rol                 VARCHAR(50)  NOT NULL DEFAULT 'Buscador',
    fecha_registro      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  pienda_empleo.usuarios                    IS 'Usuarios registrados en la plataforma (buscadores, comerciantes y administradores).';
COMMENT ON COLUMN pienda_empleo.usuarios.rol                IS 'Valores esperados: Buscador | Comerciante | Administrador';
COMMENT ON COLUMN pienda_empleo.usuarios.contrasena_hash    IS 'Hash bcrypt de la contraseña.';


-- ─────────────────────────────────────────────
-- 4.2 CATEGORIAS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.categorias (
    id_categoria        SERIAL PRIMARY KEY,
    nombre_categoria    VARCHAR(100) NOT NULL,
    icono_identificador VARCHAR(100)
);

COMMENT ON TABLE pienda_empleo.categorias IS 'Categorías de empleo (construcción, belleza, automotriz, etc.).';


-- ─────────────────────────────────────────────
-- 4.3 NEGOCIOS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.negocios (
    id_negocio       SERIAL PRIMARY KEY,
    id_empleador     INT          NOT NULL REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE CASCADE UNIQUE,
    nombre_negocio   VARCHAR(150) NOT NULL,
    descripcion      TEXT,
    sector_principal VARCHAR(100),
    direccion        VARCHAR(255),
    barrio_zona      VARCHAR(100),
    celular_negocio  VARCHAR(15),
    sitio_web        VARCHAR(255),
    logo_url         VARCHAR(255),
    fecha_registro   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    activo           BOOLEAN      DEFAULT TRUE
);

COMMENT ON TABLE pienda_empleo.negocios IS 'Perfil del comerciante/empleador con datos de su negocio.';


-- ─────────────────────────────────────────────
-- 4.4 VACANTES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.vacantes (
    id_vacante          SERIAL PRIMARY KEY,
    id_empleador        INT          NOT NULL REFERENCES pienda_empleo.usuarios(id_usuario)   ON DELETE CASCADE,
    id_categoria        INT          REFERENCES pienda_empleo.categorias(id_categoria)        ON DELETE SET NULL,
    titulo_empleo       VARCHAR(150) NOT NULL,
    nombre_negocio      VARCHAR(150),
    descripcion         TEXT,
    coordenadas_local   GEOMETRY(Point, 4326),          -- PostGIS: latitud/longitud del local
    sector_zona         VARCHAR(100),
    es_urgente          BOOLEAN      DEFAULT FALSE,
    activa              BOOLEAN      DEFAULT TRUE,
    fecha_publicacion   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    cupos_disponibles   INT          DEFAULT 1
);

COMMENT ON TABLE  pienda_empleo.vacantes                    IS 'Ofertas de trabajo publicadas por los comerciantes.';
COMMENT ON COLUMN pienda_empleo.vacantes.coordenadas_local  IS 'Punto geográfico (PostGIS SRID 4326) de la ubicación del negocio.';
COMMENT ON COLUMN pienda_empleo.vacantes.es_urgente         IS 'TRUE si la vacante tiene carácter urgente.';


-- ─────────────────────────────────────────────
-- 4.5 POSTULACIONES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.postulaciones (
    id_postulacion   SERIAL PRIMARY KEY,
    id_vacante       INT         NOT NULL REFERENCES pienda_empleo.vacantes(id_vacante)    ON DELETE CASCADE,
    id_aspirante     INT         NOT NULL REFERENCES pienda_empleo.usuarios(id_usuario)    ON DELETE CASCADE,
    estado           VARCHAR(50) NOT NULL DEFAULT 'pendiente',   -- pendiente | aceptado | rechazado | contratado
    fecha_postulacion TIMESTAMP  DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (id_vacante, id_aspirante)
);

COMMENT ON TABLE  pienda_empleo.postulaciones        IS 'Registro de las postulaciones de buscadores a vacantes.';
COMMENT ON COLUMN pienda_empleo.postulaciones.estado IS 'pendiente | aceptado | rechazado | contratado';


-- ─────────────────────────────────────────────
-- 4.6 MENSAJES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.mensajes (
    id_mensaje           SERIAL PRIMARY KEY,
    id_postulacion       INT         REFERENCES pienda_empleo.postulaciones(id_postulacion) ON DELETE SET NULL,
    id_emisor            INT         NOT NULL REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE CASCADE,
    id_receptor          INT         NOT NULL REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE CASCADE,
    contenido_texto      TEXT        NOT NULL,
    es_accion_inteligente BOOLEAN    DEFAULT FALSE,
    tipo_accion_rapida   VARCHAR(50),                  -- ej: 'llamar', 'confirmar_entrevista', etc.
    leido                BOOLEAN     DEFAULT FALSE,
    fecha_envio          TIMESTAMP   DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  pienda_empleo.mensajes                     IS 'Mensajes entre buscadores y comerciantes vinculados a una postulación.';
COMMENT ON COLUMN pienda_empleo.mensajes.es_accion_inteligente IS 'TRUE si el mensaje fue generado como acción rápida/inteligente.';
COMMENT ON COLUMN pienda_empleo.mensajes.tipo_accion_rapida  IS 'Etiqueta de la acción rápida: llamar, confirmar_entrevista, etc.';


-- ─────────────────────────────────────────────
-- 4.7 HABILIDADES_TAGS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.habilidades_tags (
    id_habilidac      SERIAL PRIMARY KEY,
    id_categoria      INT          REFERENCES pienda_empleo.categorias(id_categoria) ON DELETE SET NULL,
    nombre_habilidad  VARCHAR(100) NOT NULL
);

COMMENT ON TABLE pienda_empleo.habilidades_tags IS 'Catálogo de habilidades/tags asociados a categorías de empleo.';


-- ─────────────────────────────────────────────
-- 4.8 PERFILES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.perfiles (
    id_perfil             SERIAL PRIMARY KEY,
    id_usuario            INT          NOT NULL REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE CASCADE UNIQUE,
    foto_url              VARCHAR(500),
    edad                  INT,
    direccion_residencia  VARCHAR(255),
    barrio_vereda         VARCHAR(100),
    coordenadas           GEOMETRY(Point, 4326),       -- PostGIS: ubicación del buscador
    disponibilidad        VARCHAR(100),                -- ej: 'tiempo completo', 'medio tiempo'
    disponible_ahora      BOOLEAN      DEFAULT FALSE,
    foto_perfil           VARCHAR(500)
);

COMMENT ON TABLE  pienda_empleo.perfiles               IS 'Perfil laboral del buscador de empleo.';
COMMENT ON COLUMN pienda_empleo.perfiles.coordenadas   IS 'Punto geográfico (PostGIS SRID 4326) de la residencia del aspirante.';
COMMENT ON COLUMN pienda_empleo.perfiles.disponible_ahora IS 'TRUE si el buscador está disponible de forma inmediata.';


-- ─────────────────────────────────────────────
-- 4.9 PERFIL_HABILIDADES  (tabla puente)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.perfil_habilidades (
    id_perfil    INT NOT NULL REFERENCES pienda_empleo.perfiles(id_perfil)               ON DELETE CASCADE,
    id_habilidac INT NOT NULL REFERENCES pienda_empleo.habilidades_tags(id_habilidac)    ON DELETE CASCADE,
    PRIMARY KEY (id_perfil, id_habilidac)
);

COMMENT ON TABLE pienda_empleo.perfil_habilidades IS 'Relación muchos-a-muchos entre perfiles y habilidades.';


-- ─────────────────────────────────────────────
-- 4.10 EXPERIENCIA_LABORAL
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.experiencia_laboral (
    id_experiencia       SERIAL PRIMARY KEY,
    id_perfil            INT          NOT NULL REFERENCES pienda_empleo.perfiles(id_perfil) ON DELETE CASCADE,
    lugar_empresa        VARCHAR(150),
    tiempo_duracion      VARCHAR(100),                 -- ej: '6 meses', '2 años'
    nombre_referencia    VARCHAR(150),
    verificado_por_nombre VARCHAR(150)
);

COMMENT ON TABLE pienda_empleo.experiencia_laboral IS 'Experiencia laboral previa declarada por el buscador.';


-- ─────────────────────────────────────────────
-- 4.11 REPORTES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.reportes (
    id_reporte   SERIAL PRIMARY KEY,
    id_usuario   INT         REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE CASCADE,
    asunto       VARCHAR(200) NOT NULL,
    descripcion  TEXT         NOT NULL,
    tipo         VARCHAR(50)  DEFAULT 'general',       -- bug | queja | sugerencia | general
    estado       VARCHAR(20)  DEFAULT 'pendiente',     -- pendiente | en_revision | resuelto
    leido        BOOLEAN      DEFAULT FALSE,
    creado_en    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    respuesta    TEXT
);

COMMENT ON TABLE  pienda_empleo.reportes        IS 'Reportes y tickets de soporte enviados por los usuarios.';
COMMENT ON COLUMN pienda_empleo.reportes.tipo   IS 'bug | queja | sugerencia | general';
COMMENT ON COLUMN pienda_empleo.reportes.estado IS 'pendiente | en_revision | resuelto';


-- ─────────────────────────────────────────────
-- 4.12 ADMIN_LOGS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pienda_empleo.admin_logs (
    id_log      SERIAL PRIMARY KEY,
    id_admin    INT         REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE SET NULL,
    accion      VARCHAR(50)  NOT NULL,
    descripcion TEXT,
    creado_en   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE pienda_empleo.admin_logs IS 'Registro de acciones realizadas por administradores.';


-- =====================================================================
-- 5. ÍNDICES
-- =====================================================================

-- Usuarios
CREATE INDEX IF NOT EXISTS idx_usuarios_celular
    ON pienda_empleo.usuarios (celular);

CREATE INDEX IF NOT EXISTS idx_usuarios_rol
    ON pienda_empleo.usuarios (rol);

-- Negocios
CREATE INDEX IF NOT EXISTS idx_negocios_empleador
    ON pienda_empleo.negocios (id_empleador);

-- Vacantes
CREATE INDEX IF NOT EXISTS idx_vacantes_empleador
    ON pienda_empleo.vacantes (id_empleador);

CREATE INDEX IF NOT EXISTS idx_vacantes_categoria
    ON pienda_empleo.vacantes (id_categoria);

CREATE INDEX IF NOT EXISTS idx_vacantes_empleador_activa
    ON pienda_empleo.vacantes (id_empleador, activa);

-- Postulaciones
CREATE INDEX IF NOT EXISTS idx_postulaciones_vacante
    ON pienda_empleo.postulaciones (id_vacante);

CREATE INDEX IF NOT EXISTS idx_postulaciones_aspirante
    ON pienda_empleo.postulaciones (id_aspirante);

CREATE INDEX IF NOT EXISTS idx_postulaciones_estado
    ON pienda_empleo.postulaciones (estado);

-- Mensajes
CREATE INDEX IF NOT EXISTS idx_mensajes_postulacion
    ON pienda_empleo.mensajes (id_postulacion);

CREATE INDEX IF NOT EXISTS idx_mensajes_emisor
    ON pienda_empleo.mensajes (id_emisor);

CREATE INDEX IF NOT EXISTS idx_mensajes_receptor
    ON pienda_empleo.mensajes (id_receptor);

CREATE INDEX IF NOT EXISTS idx_mensajes_leido
    ON pienda_empleo.mensajes (leido);

-- Habilidades
CREATE INDEX IF NOT EXISTS idx_habilidades_categoria
    ON pienda_empleo.habilidades_tags (id_categoria);

-- Perfiles
CREATE INDEX IF NOT EXISTS idx_perfiles_usuario
    ON pienda_empleo.perfiles (id_usuario);

CREATE INDEX IF NOT EXISTS idx_perfiles_disponible
    ON pienda_empleo.perfiles (disponible_ahora);

-- Experiencia laboral
CREATE INDEX IF NOT EXISTS idx_experiencia_perfil
    ON pienda_empleo.experiencia_laboral (id_perfil);

-- Reportes
CREATE INDEX IF NOT EXISTS idx_reportes_usuario
    ON pienda_empleo.reportes (id_usuario);

CREATE INDEX IF NOT EXISTS idx_reportes_estado
    ON pienda_empleo.reportes (estado);

-- Admin logs
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin
    ON pienda_empleo.admin_logs (id_admin);


-- =====================================================================
-- 6. VISTAS
-- =====================================================================

-- ─────────────────────────────────────────────
-- Vista: Resumen del negocio con estadísticas
-- ─────────────────────────────────────────────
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
    COUNT(DISTINCT v.id_vacante)                                    AS total_vacantes,
    COUNT(DISTINCT CASE WHEN v.activa THEN v.id_vacante END)        AS vacantes_activas,
    COUNT(DISTINCT p.id_postulacion)                                AS total_postulados,
    COUNT(DISTINCT p.id_aspirante)                                  AS candidatos_unicos
FROM pienda_empleo.negocios n
LEFT JOIN pienda_empleo.vacantes     v ON v.id_empleador = n.id_empleador
LEFT JOIN pienda_empleo.postulaciones p ON p.id_vacante  = v.id_vacante
GROUP BY
    n.id_negocio, n.id_empleador, n.nombre_negocio, n.descripcion,
    n.sector_principal, n.direccion, n.barrio_zona, n.celular_negocio,
    n.sitio_web, n.logo_url;

COMMENT ON VIEW pienda_empleo.v_resumen_negocio IS
    'Estadísticas agregadas por negocio: total de vacantes, vacantes activas, postulados y candidatos únicos.';


-- =====================================================================
-- 7. DATOS INICIALES
-- =====================================================================

-- ─────────────────────────────────────────────
-- 7.1 Categorías de empleo
-- ─────────────────────────────────────────────
INSERT INTO pienda_empleo.categorias (nombre_categoria, icono_identificador) VALUES
    ('Construcción',        'construccion'),
    ('Belleza y Estética',  'belleza'),
    ('Automotriz',          'automotriz'),
    ('Panadería y Repostería', 'panadero'),
    ('Comercio / Tienda',   'tienda'),
    ('Confección y Ropa',   'ropa'),
    ('Tecnología',          'tecnologia'),
    ('Servicios Generales', 'servicios')
ON CONFLICT DO NOTHING;

-- ─────────────────────────────────────────────
-- 7.2 Usuario administrador
-- Contraseña: admin2024  (hash bcrypt cost 10)
-- ─────────────────────────────────────────────

-- PASO 1: Agregar valor al enum si no existe
-- (ejecutar solo si el tipo es ENUM en lugar de VARCHAR)
-- ALTER TYPE pienda_empleo.tipo_usuario ADD VALUE IF NOT EXISTS 'Administrador';

-- PASO 2: Insertar o actualizar el administrador
INSERT INTO pienda_empleo.usuarios
    (nombre_completo, celular, correo_electronico, contrasena_hash, rol)
VALUES (
    'Administrador PiendaEmpleo',
    '3000000000',
    'admin@gmail.com',
    '$2a$10$hwiaEyFFT1.9jBHpAFKLjeImdgViaFULanth./Db3PBlCLeKiFTki',
    'Administrador'
)
ON CONFLICT (celular) DO UPDATE SET
    contrasena_hash    = EXCLUDED.contrasena_hash,
    rol                = EXCLUDED.rol,
    correo_electronico = EXCLUDED.correo_electronico;


-- =====================================================================
-- VERIFICACIÓN
-- =====================================================================
-- Ejecutar estas consultas para confirmar que todo quedó bien:

-- SELECT table_name
--   FROM information_schema.tables
--  WHERE table_schema = 'pienda_empleo'
--  ORDER BY table_name;

-- SELECT id_usuario, nombre_completo, celular, rol
--   FROM pienda_empleo.usuarios
--  WHERE rol = 'Administrador';

-- SELECT nombre_categoria, icono_identificador
--   FROM pienda_empleo.categorias
--  ORDER BY id_categoria;
