const pool = require('../db');

// ── GET MI NEGOCIO ─────────────────────────────────────────────────
const getMiNegocio = async (req, res) => {
  const { id_usuario } = req.usuario;

  try {
    // Get negocio info + stats
    const result = await pool.query(
      `SELECT
        n.id_negocio, n.nombre_negocio, n.descripcion, n.sector_principal,
        n.direccion, n.barrio_zona, n.celular_negocio, n.sitio_web, n.logo_url,
        COUNT(DISTINCT v.id_vacante) AS total_vacantes,
        COUNT(DISTINCT CASE WHEN v.activa = TRUE THEN v.id_vacante END) AS vacantes_activas,
        COUNT(DISTINCT p.id_postulacion) AS total_postulados,
        COUNT(DISTINCT p.id_aspirante) AS candidatos_unicos
       FROM pienda_empleo.negocios n
       LEFT JOIN pienda_empleo.vacantes v ON v.id_empleador = n.id_empleador
       LEFT JOIN pienda_empleo.postulaciones p ON p.id_vacante = v.id_vacante
       WHERE n.id_empleador = $1
       GROUP BY n.id_negocio, n.nombre_negocio, n.descripcion, n.sector_principal,
                n.direccion, n.barrio_zona, n.celular_negocio, n.sitio_web, n.logo_url`,
      [id_usuario]
    );

    if (result.rows.length === 0) {
      return res.status(200).json({ negocio: null });
    }

    return res.status(200).json({ negocio: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener negocio:', error.message);
    return res.status(500).json({ message: 'Error al obtener el negocio.' });
  }
};

// ── CREAR O ACTUALIZAR MI NEGOCIO ──────────────────────────────────
const upsertMiNegocio = async (req, res) => {
  const { id_usuario } = req.usuario;
  const {
    nombre_negocio, descripcion, sector_principal,
    direccion, barrio_zona, celular_negocio, sitio_web,
  } = req.body;

  if (!nombre_negocio?.trim()) {
    return res.status(400).json({ message: 'El nombre del negocio es obligatorio.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO pienda_empleo.negocios
         (id_empleador, nombre_negocio, descripcion, sector_principal,
          direccion, barrio_zona, celular_negocio, sitio_web)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id_empleador) DO UPDATE SET
         nombre_negocio   = EXCLUDED.nombre_negocio,
         descripcion      = EXCLUDED.descripcion,
         sector_principal = EXCLUDED.sector_principal,
         direccion        = EXCLUDED.direccion,
         barrio_zona      = EXCLUDED.barrio_zona,
         celular_negocio  = EXCLUDED.celular_negocio,
         sitio_web        = EXCLUDED.sitio_web
       RETURNING *`,
      [
        id_usuario,
        nombre_negocio.trim(),
        descripcion?.trim() || null,
        sector_principal?.trim() || null,
        direccion?.trim() || null,
        barrio_zona?.trim() || null,
        celular_negocio?.trim() || null,
        sitio_web?.trim() || null,
      ]
    );

    return res.status(200).json({
      message: 'Negocio guardado exitosamente.',
      negocio: result.rows[0],
    });
  } catch (error) {
    console.error('Error al guardar negocio:', error.message);
    return res.status(500).json({ message: 'Error al guardar el negocio.' });
  }
};

module.exports = { getMiNegocio, upsertMiNegocio };
