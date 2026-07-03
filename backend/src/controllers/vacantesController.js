const pool = require('../db');

// ── CREAR VACANTE ──────────────────────────────────────────────────
const crearVacante = async (req, res) => {
  const { id_usuario } = req.usuario; // from JWT middleware

  const {
    titulo_empleo,
    nombre_negocio,
    descripcion,
    sector_zona,
    es_urgente,
    cupos_disponibles,
    id_categoria,
    latitud,
    longitud,
  } = req.body;

  if (!titulo_empleo || !nombre_negocio || !sector_zona) {
    return res.status(400).json({
      message: 'Título del empleo, nombre del negocio y sector/zona son obligatorios.',
    });
  }

  // Use provided coordinates or default to Piendamó center
  const lat = parseFloat(latitud) || 2.6269;
  const lng = parseFloat(longitud) || -76.5267;
  const urgente = es_urgente === true || es_urgente === 'true';
  const cupos = parseInt(cupos_disponibles) || 1;

  try {
    let result;

    // Try with PostGIS first
    try {
      result = await pool.query(
        `INSERT INTO pienda_empleo.vacantes
           (id_empleador, id_categoria, titulo_empleo, nombre_negocio,
            descripcion, coordenadas_local, sector_zona, es_urgente,
            cupos_disponibles, activa)
         VALUES
           ($1, $2, $3, $4, $5,
            ST_SetSRID(ST_MakePoint($6::float8, $7::float8), 4326),
            $8, $9, $10, TRUE)
         RETURNING id_vacante, titulo_empleo, nombre_negocio, sector_zona,
                   es_urgente, cupos_disponibles, activa, fecha_publicacion`,
        [
          id_usuario,
          id_categoria || null,
          titulo_empleo,
          nombre_negocio,
          descripcion || null,
          lng,
          lat,
          sector_zona,
          urgente,
          cupos,
        ]
      );
    } catch (postgisError) {
      // Fallback: insert without coordinates (column must be nullable)
      console.warn('PostGIS no disponible, insertando sin coordenadas:', postgisError.message);
      result = await pool.query(
        `INSERT INTO pienda_empleo.vacantes
           (id_empleador, id_categoria, titulo_empleo, nombre_negocio,
            descripcion, sector_zona, es_urgente, cupos_disponibles, activa)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
         RETURNING id_vacante, titulo_empleo, nombre_negocio, sector_zona,
                   es_urgente, cupos_disponibles, activa, fecha_publicacion`,
        [
          id_usuario,
          id_categoria || null,
          titulo_empleo,
          nombre_negocio,
          descripcion || null,
          sector_zona,
          urgente,
          cupos,
        ]
      );
    }

    return res.status(201).json({
      message: 'Vacante publicada exitosamente.',
      vacante: result.rows[0],
    });
  } catch (error) {
    console.error('Error al crear vacante:', error.message);

    // If column is NOT NULL and PostGIS is missing, give clear instructions
    if (error.message.includes('null value') && error.message.includes('coordenadas_local')) {
      return res.status(500).json({
        message: 'Configura PostGIS o ejecuta el script db-postgis-setup.sql para hacer coordenadas opcional.',
      });
    }

    return res.status(500).json({
      message: 'Error al publicar la vacante: ' + error.message,
    });
  }
};

// ── LISTAR VACANTES DEL COMERCIANTE (con conteo de postulados) ────
const misVacantes = async (req, res) => {
  const { id_usuario } = req.usuario;

  try {
    const result = await pool.query(
      `SELECT v.id_vacante, v.titulo_empleo, v.nombre_negocio, v.sector_zona,
              v.es_urgente, v.cupos_disponibles, v.activa, v.fecha_publicacion,
              COUNT(p.id_postulacion) AS total_postulados,
              COUNT(CASE WHEN p.estado = 'Enviado' THEN 1 END) AS sin_revisar,
              COUNT(CASE WHEN p.estado = 'En Selección' THEN 1 END) AS preseleccionados
       FROM pienda_empleo.vacantes v
       LEFT JOIN pienda_empleo.postulaciones p ON p.id_vacante = v.id_vacante
       WHERE v.id_empleador = $1
       GROUP BY v.id_vacante
       ORDER BY v.fecha_publicacion DESC`,
      [id_usuario]
    );

    const activas = result.rows.filter(v => v.activa).length;
    const nuevosPostulados = result.rows.reduce((sum, v) => sum + parseInt(v.sin_revisar || 0), 0);

    return res.status(200).json({
      vacantes: result.rows,
      stats: { vacantesActivas: activas, postuladosNuevos: nuevosPostulados },
    });
  } catch (error) {
    console.error('Error al listar vacantes:', error.message);
    return res.status(500).json({ message: 'Error al obtener las vacantes.' });
  }
};

// ── VACANTES ACTIVAS (para buscadores) ────────────────────────────
const vacantesActivas = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.id_vacante, v.titulo_empleo, v.nombre_negocio, v.sector_zona,
              v.descripcion, v.es_urgente, v.cupos_disponibles, v.fecha_publicacion,
              COUNT(p.id_postulacion) AS total_postulados
       FROM pienda_empleo.vacantes v
       LEFT JOIN pienda_empleo.postulaciones p ON p.id_vacante = v.id_vacante
       WHERE v.activa = TRUE
       GROUP BY v.id_vacante
       ORDER BY v.es_urgente DESC, v.fecha_publicacion DESC
       LIMIT 50`
    );

    return res.status(200).json({ vacantes: result.rows });
  } catch (error) {
    console.error('Error al listar vacantes activas:', error.message);
    return res.status(500).json({ message: 'Error al obtener las vacantes.' });
  }
};

// ── TOGGLE ACTIVA/INACTIVA ────────────────────────────────────────
const toggleVacante = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE pienda_empleo.vacantes
       SET activa = NOT activa
       WHERE id_vacante = $1 AND id_empleador = $2
       RETURNING id_vacante, activa`,
      [id, id_usuario]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Vacante no encontrada.' });
    }

    return res.status(200).json({
      message: 'Estado actualizado.',
      vacante: result.rows[0],
    });
  } catch (error) {
    console.error('Error al actualizar vacante:', error.message);
    return res.status(500).json({ message: 'Error al actualizar la vacante.' });
  }
};

module.exports = { crearVacante, misVacantes, vacantesActivas, toggleVacante };
