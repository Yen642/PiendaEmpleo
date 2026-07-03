-- =====================================================================
-- TABLA: OTP VERIFICACION CELULAR — PiendaEmpleo
-- =====================================================================

CREATE TABLE IF NOT EXISTS pienda_empleo.otp_verificaciones (
    id_otp        SERIAL PRIMARY KEY,
    id_usuario    INT REFERENCES pienda_empleo.usuarios(id_usuario) ON DELETE CASCADE,
    celular       VARCHAR(15) NOT NULL,
    codigo        VARCHAR(6) NOT NULL,
    metodo        VARCHAR(10) DEFAULT 'whatsapp', -- 'sms' | 'whatsapp'
    usado         BOOLEAN DEFAULT FALSE,
    creado_en     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expira_en     TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '5 minutes')
);

-- Índice para búsqueda rápida
CREATE INDEX IF NOT EXISTS idx_otp_usuario ON pienda_empleo.otp_verificaciones(id_usuario);

-- Limpiar OTPs expirados automáticamente (ejecutar manualmente o con pg_cron)
-- DELETE FROM pienda_empleo.otp_verificaciones WHERE expira_en < NOW();
