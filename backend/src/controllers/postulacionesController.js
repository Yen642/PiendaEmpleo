const pool = require('../db');

// ── POSTULARSE A UNA VACANTE ───────────────────────────────────────
const postularse = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id_vacante } = req.body;

  if (!id_vacante) {
    return res.status(400).json({ message: 'El ID de la vacante es obligatorio.' });
  }

  try {
    // Verify vacancy exists and is active
    const vacante = await pool.query(
      `SELECT id_vacante, titulo_empleo, id_empleador
       FROM pienda_empleo.vacantes
       WHERE id_vacante = $1 AND activa = TRUE`,
      [id_vacante]
    );

    if (vacante.rows.length === 0) {
      return res.status(404).json({ message: 'La vacante no existe o ya no está activa.' });
    }

    // Cannot apply to own vacancy
    if (vacante.rows[0].id_empleador === id_usuario) {
      return res.status(400).json({ message: 'No puedes postularte a tu propia vacante.' });
    }

    // Check for duplicate application
    const yaPostulado = await pool.query(
      `SELECT id_postulacion FROM pienda_empleo.postulaciones
       WHERE id_vacante = $1 AND id_aspirante = $2`,
      [id_vacante, id_usuario]
    );

    if (yaPostulado.rows.length > 0) {
      return res.status(409).json({ message: 'Ya te has postulado a esta vacante.' });
    }

    const result = await pool.query(
      `INSERT INTO pienda_empleo.postulaciones (id_vacante, id_aspirante, estado)
       VALUES ($1, $2, 'Enviado')
       RETURNING id_postulacion, id_vacante, estado, fecha_postulacion`,
      [id_vacante, id_usuario]
    );

    return res.status(201).json({
      message: `Te postulaste exitosamente a "${vacante.rows[0].titulo_empleo}".`,
      postulacion: result.rows[0],
    });
  } catch (error) {
    console.error('Error al postularse:', error.message);
    return res.status(500).json({ message: 'Error al procesar la postulación.' });
  }
};

// ── MIS POSTULACIONES (buscador) ───────────────────────────────────
const misPostulaciones = async (req, res) => {
  const { id_usuario } = req.usuario;

  try {
    const result = await pool.query(
      `SELECT p.id_postulacion, p.estado, p.fecha_postulacion,
              v.id_vacante, v.titulo_empleo, v.nombre_negocio, v.sector_zona, v.es_urgente
       FROM pienda_empleo.postulaciones p
       JOIN pienda_empleo.vacantes v ON v.id_vacante = p.id_vacante
       WHERE p.id_aspirante = $1
       ORDER BY p.fecha_postulacion DESC`,
      [id_usuario]
    );

    return res.status(200).json({
      postulaciones: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error('Error al obtener postulaciones:', error.message);
    return res.status(500).json({ message: 'Error al obtener tus postulaciones.' });
  }
};

// ── POSTULACIONES DE UNA VACANTE (comerciante) ─────────────────────
const postulacionesPorVacante = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id } = req.params;

  try {
    // Verify the vacancy belongs to this comerciante
    const vacante = await pool.query(
      `SELECT id_vacante FROM pienda_empleo.vacantes
       WHERE id_vacante = $1 AND id_empleador = $2`,
      [id, id_usuario]
    );

    if (vacante.rows.length === 0) {
      return res.status(403).json({ message: 'No tienes acceso a esta vacante.' });
    }

    const result = await pool.query(
      `SELECT p.id_postulacion, p.estado, p.fecha_postulacion,
              u.id_usuario, u.nombre_completo, u.celular, u.correo_electronico,
              pf.id_perfil, pf.barrio_vereda, pf.direccion_residencia, pf.disponibilidad,
              COALESCE(
                json_agg(DISTINCT jsonb_build_object('nombre', ht.nombre_habilidad))
                FILTER (WHERE ht.id_habilidad IS NOT NULL), '[]'
              ) AS habilidades,
              COALESCE(
                json_agg(DISTINCT jsonb_build_object(
                  'id', el.id_experiencia,
                  'lugar', el.lugar_empresa,
                  'duracion', el.tiempo_duracion,
                  'referencia', el.nombre_referencia
                )) FILTER (WHERE el.id_experiencia IS NOT NULL), '[]'
              ) AS experiencia
       FROM pienda_empleo.postulaciones p
       JOIN pienda_empleo.usuarios u ON u.id_usuario = p.id_aspirante
       LEFT JOIN pienda_empleo.perfiles pf ON pf.id_usuario = u.id_usuario
       LEFT JOIN pienda_empleo.perfil_habilidades ph ON ph.id_perfil = pf.id_perfil
       LEFT JOIN pienda_empleo.habilidades_tags ht ON ht.id_habilidad = ph.id_habilidad
       LEFT JOIN pienda_empleo.experiencia_laboral el ON el.id_perfil = pf.id_perfil
       WHERE p.id_vacante = $1
       GROUP BY p.id_postulacion, p.estado, p.fecha_postulacion,
                u.id_usuario, u.nombre_completo, u.celular, u.correo_electronico,
                pf.id_perfil, pf.barrio_vereda, pf.direccion_residencia, pf.disponibilidad
       ORDER BY p.fecha_postulacion DESC`,
      [id]
    );

    return res.status(200).json({
      postulaciones: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error('Error al obtener postulaciones de vacante:', error.message);
    return res.status(500).json({ message: 'Error al obtener los postulados.' });
  }
};

// ── TODOS LOS CANDIDATOS DEL COMERCIANTE ──────────────────────────
const candidatosDelComerciante = async (req, res) => {
  const { id_usuario } = req.usuario;

  try {
    const result = await pool.query(
      `SELECT
        u.id_usuario, u.nombre_completo, u.celular, u.correo_electronico,
        pf.barrio_vereda, pf.disponibilidad, pf.disponible_ahora, pf.foto_perfil,
        p.id_postulacion, p.estado, p.fecha_postulacion,
        v.id_vacante, v.titulo_empleo, v.nombre_negocio, v.sector_zona,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object('nombre', ht.nombre_habilidad))
          FILTER (WHERE ht.id_habilidad IS NOT NULL), '[]'
        ) AS habilidades
       FROM pienda_empleo.postulaciones p
       JOIN pienda_empleo.usuarios u ON u.id_usuario = p.id_aspirante
       JOIN pienda_empleo.vacantes v ON v.id_vacante = p.id_vacante
       LEFT JOIN pienda_empleo.perfiles pf ON pf.id_usuario = u.id_usuario
       LEFT JOIN pienda_empleo.perfil_habilidades ph ON ph.id_perfil = pf.id_perfil
       LEFT JOIN pienda_empleo.habilidades_tags ht ON ht.id_habilidad = ph.id_habilidad
       WHERE v.id_empleador = $1
       GROUP BY u.id_usuario, u.nombre_completo, u.celular, u.correo_electronico,
                pf.barrio_vereda, pf.disponibilidad, pf.disponible_ahora, pf.foto_perfil,
                p.id_postulacion, p.estado, p.fecha_postulacion,
                v.id_vacante, v.titulo_empleo, v.nombre_negocio, v.sector_zona
       ORDER BY p.fecha_postulacion DESC`,
      [id_usuario]
    );

    return res.status(200).json({
      candidatos: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error('Error al obtener candidatos del comerciante:', error.message);
    return res.status(500).json({ message: 'Error al obtener los candidatos.' });
  }
};

// ── ELIMINAR POSTULACIÓN (buscador retira su postulación) ──────────
const eliminarPostulacion = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id } = req.params;

  try {
    // Only the aspirant can delete their own application
    const result = await pool.query(
      `DELETE FROM pienda_empleo.postulaciones
       WHERE id_postulacion = $1 AND id_aspirante = $2
       RETURNING id_postulacion`,
      [id, id_usuario]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ message: 'No puedes eliminar esta postulación.' });
    }

    return res.status(200).json({ message: 'Postulación eliminada exitosamente.' });
  } catch (error) {
    console.error('Error al eliminar postulación:', error.message);
    return res.status(500).json({ message: 'Error al eliminar la postulación.' });
  }
};

// ── CAMBIAR ESTADO POSTULACIÓN (comerciante) ──────────────────────
const cambiarEstadoPostulacion = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id } = req.params;
  const { estado } = req.body;

  const estadosValidos = ['Enviado', 'Visto', 'En Selección', 'Finalizado'];
  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ message: 'Estado no válido.' });
  }

  try {
    // Verify the vacancy belongs to this comerciante
    const result = await pool.query(
      `UPDATE pienda_empleo.postulaciones p
       SET estado = $1
       FROM pienda_empleo.vacantes v
       WHERE p.id_postulacion = $2
         AND p.id_vacante = v.id_vacante
         AND v.id_empleador = $3
       RETURNING p.id_postulacion, p.estado`,
      [estado, id, id_usuario]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ message: 'No tienes acceso a esta postulación.' });
    }

    return res.status(200).json({ message: 'Estado actualizado.', postulacion: result.rows[0] });
  } catch (error) {
    console.error('Error al cambiar estado:', error.message);
    return res.status(500).json({ message: 'Error al actualizar el estado.' });
  }
};

module.exports = { postularse, misPostulaciones, postulacionesPorVacante, candidatosDelComerciante, eliminarPostulacion, cambiarEstadoPostulacion };
