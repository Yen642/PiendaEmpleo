const pool = require('../db');

// ── GET PERFIL COMPLETO ────────────────────────────────────────────
const getMiPerfil = async (req, res) => {
  const { id_usuario } = req.usuario;

  try {
    // Get profile
    const perfilRes = await pool.query(
      `SELECT p.id_perfil, p.foto_perfil, p.edad, p.direccion_residencia,
              p.barrio_vereda, p.disponibilidad, p.disponible_ahora,
              u.nombre_completo, u.celular, u.correo_electronico
       FROM pienda_empleo.perfiles p
       JOIN pienda_empleo.usuarios u ON u.id_usuario = p.id_usuario
       WHERE p.id_usuario = $1`,
      [id_usuario]
    );

    if (perfilRes.rows.length === 0) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    const perfil = perfilRes.rows[0];

    // Get habilidades
    const habilRes = await pool.query(
      `SELECT ht.id_habilidad, ht.nombre_habilidad
       FROM pienda_empleo.perfil_habilidades ph
       JOIN pienda_empleo.habilidades_tags ht ON ht.id_habilidad = ph.id_habilidad
       WHERE ph.id_perfil = $1
       ORDER BY ht.nombre_habilidad`,
      [perfil.id_perfil]
    );

    // Get experiencia
    const expRes = await pool.query(
      `SELECT id_experiencia, lugar_empresa, tiempo_duracion,
              nombre_referencia, verificado_por_nombre
       FROM pienda_empleo.experiencia_laboral
       WHERE id_perfil = $1
       ORDER BY id_experiencia DESC`,
      [perfil.id_perfil]
    );

    return res.status(200).json({
      perfil,
      habilidades: habilRes.rows,
      experiencia: expRes.rows,
    });
  } catch (error) {
    console.error('Error al obtener perfil:', error.message);
    return res.status(500).json({ message: 'Error al obtener el perfil.' });
  }
};

// ── AGREGAR HABILIDAD ──────────────────────────────────────────────
const agregarHabilidad = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { nombre_habilidad } = req.body;

  if (!nombre_habilidad || !nombre_habilidad.trim()) {
    return res.status(400).json({ message: 'El nombre de la habilidad es obligatorio.' });
  }

  const nombre = nombre_habilidad.trim();

  try {
    // Get perfil id
    const perfilRes = await pool.query(
      'SELECT id_perfil FROM pienda_empleo.perfiles WHERE id_usuario = $1',
      [id_usuario]
    );
    if (perfilRes.rows.length === 0) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }
    const id_perfil = perfilRes.rows[0].id_perfil;

    // Find or create habilidad tag
    const tagRes = await pool.query(
      `INSERT INTO pienda_empleo.habilidades_tags (nombre_habilidad)
       VALUES ($1)
       ON CONFLICT (nombre_habilidad) DO UPDATE SET nombre_habilidad = EXCLUDED.nombre_habilidad
       RETURNING id_habilidad, nombre_habilidad`,
      [nombre]
    );
    const { id_habilidad, nombre_habilidad: nombreFinal } = tagRes.rows[0];

    // Add to perfil (ignore if already exists)
    await pool.query(
      `INSERT INTO pienda_empleo.perfil_habilidades (id_perfil, id_habilidad)
       VALUES ($1, $2)
       ON CONFLICT (id_perfil, id_habilidad) DO NOTHING`,
      [id_perfil, id_habilidad]
    );

    return res.status(201).json({
      message: 'Habilidad agregada.',
      habilidad: { id_habilidad, nombre_habilidad: nombreFinal },
    });
  } catch (error) {
    console.error('Error al agregar habilidad:', error.message);
    return res.status(500).json({ message: 'Error al agregar la habilidad.' });
  }
};

// ── ELIMINAR HABILIDAD ─────────────────────────────────────────────
const eliminarHabilidad = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id } = req.params;

  try {
    const perfilRes = await pool.query(
      'SELECT id_perfil FROM pienda_empleo.perfiles WHERE id_usuario = $1',
      [id_usuario]
    );
    if (perfilRes.rows.length === 0) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }
    const id_perfil = perfilRes.rows[0].id_perfil;

    await pool.query(
      'DELETE FROM pienda_empleo.perfil_habilidades WHERE id_perfil = $1 AND id_habilidad = $2',
      [id_perfil, id]
    );

    return res.status(200).json({ message: 'Habilidad eliminada.' });
  } catch (error) {
    console.error('Error al eliminar habilidad:', error.message);
    return res.status(500).json({ message: 'Error al eliminar la habilidad.' });
  }
};

// ── AGREGAR EXPERIENCIA ────────────────────────────────────────────
const agregarExperiencia = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { lugar_empresa, tiempo_duracion, nombre_referencia, verificado_por_nombre } = req.body;

  if (!lugar_empresa || !tiempo_duracion) {
    return res.status(400).json({ message: 'Lugar/empresa y tiempo de duración son obligatorios.' });
  }

  try {
    const perfilRes = await pool.query(
      'SELECT id_perfil FROM pienda_empleo.perfiles WHERE id_usuario = $1',
      [id_usuario]
    );
    if (perfilRes.rows.length === 0) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }
    const id_perfil = perfilRes.rows[0].id_perfil;

    const result = await pool.query(
      `INSERT INTO pienda_empleo.experiencia_laboral
         (id_perfil, lugar_empresa, tiempo_duracion, nombre_referencia, verificado_por_nombre)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        id_perfil,
        lugar_empresa.trim(),
        tiempo_duracion.trim(),
        nombre_referencia?.trim() || null,
        verificado_por_nombre?.trim() || null,
      ]
    );

    return res.status(201).json({
      message: 'Experiencia agregada.',
      experiencia: result.rows[0],
    });
  } catch (error) {
    console.error('Error al agregar experiencia:', error.message);
    return res.status(500).json({ message: 'Error al agregar la experiencia.' });
  }
};

// ── ELIMINAR EXPERIENCIA ───────────────────────────────────────────
const eliminarExperiencia = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id } = req.params;

  try {
    const perfilRes = await pool.query(
      'SELECT id_perfil FROM pienda_empleo.perfiles WHERE id_usuario = $1',
      [id_usuario]
    );
    if (perfilRes.rows.length === 0) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }
    const id_perfil = perfilRes.rows[0].id_perfil;

    const result = await pool.query(
      'DELETE FROM pienda_empleo.experiencia_laboral WHERE id_experiencia = $1 AND id_perfil = $2 RETURNING id_experiencia',
      [id, id_perfil]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Experiencia no encontrada.' });
    }

    return res.status(200).json({ message: 'Experiencia eliminada.' });
  } catch (error) {
    console.error('Error al eliminar experiencia:', error.message);
    return res.status(500).json({ message: 'Error al eliminar la experiencia.' });
  }
};

// ── PERFIL PÚBLICO DE UN USUARIO ──────────────────────────────────
const getPerfilUsuario = async (req, res) => {
  const { id } = req.params;

  try {
    const perfilRes = await pool.query(
      `SELECT p.id_perfil, p.foto_perfil, p.edad, p.direccion_residencia,
              p.barrio_vereda, p.disponibilidad, p.disponible_ahora,
              u.nombre_completo, u.celular, u.correo_electronico
       FROM pienda_empleo.perfiles p
       JOIN pienda_empleo.usuarios u ON u.id_usuario = p.id_usuario
       WHERE p.id_usuario = $1`,
      [id]
    );

    if (perfilRes.rows.length === 0) {
      return res.status(404).json({ message: 'Perfil no encontrado.' });
    }

    const perfil = perfilRes.rows[0];

    const habilRes = await pool.query(
      `SELECT ht.nombre_habilidad
       FROM pienda_empleo.perfil_habilidades ph
       JOIN pienda_empleo.habilidades_tags ht ON ht.id_habilidad = ph.id_habilidad
       WHERE ph.id_perfil = $1
       ORDER BY ht.nombre_habilidad`,
      [perfil.id_perfil]
    );

    const expRes = await pool.query(
      `SELECT lugar_empresa, tiempo_duracion, nombre_referencia, verificado_por_nombre
       FROM pienda_empleo.experiencia_laboral
       WHERE id_perfil = $1
       ORDER BY id_experiencia DESC`,
      [perfil.id_perfil]
    );

    return res.status(200).json({
      perfil,
      habilidades: habilRes.rows.map(h => ({ nombre: h.nombre_habilidad })),
      experiencia: expRes.rows.map(e => ({
        lugar: e.lugar_empresa,
        duracion: e.tiempo_duracion,
        referencia: e.nombre_referencia,
        verificado: e.verificado_por_nombre,
      })),
    });
  } catch (error) {
    console.error('Error al obtener perfil usuario:', error.message);
    return res.status(500).json({ message: 'Error al obtener el perfil.' });
  }
};

// ── CANDIDATOS SUGERIDOS (para comerciante) ────────────────────────
const getCandidatos = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id_usuario,
              SPLIT_PART(u.nombre_completo, ' ', 1) || ' ' ||
              SUBSTRING(SPLIT_PART(u.nombre_completo, ' ', 3), 1, 1) ||
              CASE WHEN LENGTH(SPLIT_PART(u.nombre_completo, ' ', 3)) > 0 THEN '.' ELSE '' END AS nombre_corto,
              u.nombre_completo, u.celular,
              pf.barrio_vereda, pf.edad, pf.disponibilidad, pf.disponible_ahora, pf.foto_perfil,
              COALESCE(
                json_agg(DISTINCT jsonb_build_object('nombre', ht.nombre_habilidad))
                FILTER (WHERE ht.id_habilidad IS NOT NULL), '[]'
              ) AS habilidades
       FROM pienda_empleo.usuarios u
       JOIN pienda_empleo.perfiles pf ON pf.id_usuario = u.id_usuario
       LEFT JOIN pienda_empleo.perfil_habilidades ph ON ph.id_perfil = pf.id_perfil
       LEFT JOIN pienda_empleo.habilidades_tags ht ON ht.id_habilidad = ph.id_habilidad
       WHERE u.rol = 'Buscador'
         AND pf.disponible_ahora = TRUE
       GROUP BY u.id_usuario, u.nombre_completo, pf.barrio_vereda, pf.edad, pf.disponibilidad, pf.disponible_ahora
       ORDER BY pf.disponible_ahora DESC, u.id_usuario DESC
       LIMIT 20`,
    );

    return res.status(200).json({ candidatos: result.rows });
  } catch (error) {
    console.error('Error al obtener candidatos:', error.message);
    return res.status(500).json({ message: 'Error al obtener candidatos.' });
  }
};

module.exports = {
  getMiPerfil,
  agregarHabilidad,
  eliminarHabilidad,
  agregarExperiencia,
  eliminarExperiencia,
  getCandidatos,
  getPerfilUsuario,
};
