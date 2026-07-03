-- =====================================================================
-- ADMINISTRADOR — PiendaEmpleo
-- ⚠️ EJECUTAR EN DOS PASOS SEPARADOS
-- =====================================================================

-- ===== PASO 1: Ejecutar esto primero (solo esto) y hacer COMMIT =====
-- En pgAdmin: selecciona solo este bloque y ejecútalo

ALTER TYPE pienda_empleo.tipo_usuario ADD VALUE IF NOT EXISTS 'Administrador';

-- =====================================================================
-- ===== PASO 2: Después de que el PASO 1 termine, ejecuta esto =====
-- =====================================================================

-- Crear el usuario administrador
-- Contraseña: admin2024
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
  contrasena_hash = '$2a$10$hwiaEyFFT1.9jBHpAFKLjeImdgViaFULanth./Db3PBlCLeKiFTki',
  rol = 'Administrador',
  correo_electronico = 'admin@gmail.com';

-- Crear tabla de logs admin (si no existe)
CREATE TABLE IF NOT EXISTS pienda_empleo.admin_logs (
  id_log       SERIAL PRIMARY KEY,
  id_admin     INT REFERENCES pienda_empleo.usuarios(id_usuario),
  accion       VARCHAR(50) NOT NULL,
  descripcion  TEXT,
  creado_en    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Verificar que se creó correctamente:
SELECT id_usuario, nombre_completo, celular, correo_electronico, rol
FROM pienda_empleo.usuarios
WHERE celular = '3000000000';
