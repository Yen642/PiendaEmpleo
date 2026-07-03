const pool = require('../db');

// ── ENVIAR REPORTE (usuario → admin) ──────────────────────────────
const enviarReporte = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { asunto, descripcion, tipo } = req.body;

  if (!asunto?.trim() || !descripcion?.trim()) {
    return res.status(400).json({ message: 'Asunto y descripción son obligatorios.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO pienda_empleo.reportes (id_usuario, asunto, descripcion, tipo)
       VALUES ($1, $2, $3, $4)
       RETURNING id_reporte, asunto, tipo, estado, creado_en`,
      [id_usuario, asunto.trim(), descripcion.trim(), tipo || 'general']
    );

    return res.status(201).json({
      message: 'Reporte enviado. El equipo de PiendaEmpleo lo revisará pronto. 🙏',
      reporte: result.rows[0],
    });
  } catch (error) {
    console.error('Error enviando reporte:', error.message);
    return res.status(500).json({ message: 'Error al enviar el reporte.' });
  }
};

// ── LISTAR REPORTES (solo admin) ──────────────────────────────────
const listarReportes = async (req, res) => {
  const { estado, pagina = 1, limite = 20 } = req.query;
  const offset = (parseInt(pagina) - 1) * parseInt(limite);

  try {
    let whereClause = 'WHERE 1=1';
    const params = [];
    let idx = 1;

    if (estado) {
      whereClause += ` AND r.estado = $${idx++}`;
      params.push(estado);
    }

    const countRes = await pool.query(
      `SELECT COUNT(*) FROM pienda_empleo.reportes r ${whereClause}`,
      params
    );
    const total = parseInt(countRes.rows[0].count);
    const noLeidos = await pool.query(
      `SELECT COUNT(*) FROM pienda_empleo.reportes WHERE leido = FALSE`
    );

    const result = await pool.query(
      `SELECT r.id_reporte, r.asunto, r.descripcion, r.tipo, r.estado, r.leido, r.creado_en,
              u.id_usuario, u.nombre_completo, u.celular, u.correo_electronico, u.rol
       FROM pienda_empleo.reportes r
       JOIN pienda_empleo.usuarios u ON u.id_usuario = r.id_usuario
       ${whereClause}
       ORDER BY r.leido ASC, r.creado_en DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, parseInt(limite), offset]
    );

    return res.status(200).json({
      reportes: result.rows,
      total,
      no_leidos: parseInt(noLeidos.rows[0].count),
      pagina: parseInt(pagina),
      totalPaginas: Math.ceil(total / parseInt(limite)),
    });
  } catch (error) {
    console.error('Error listando reportes:', error.message);
    return res.status(500).json({ message: 'Error al obtener reportes.' });
  }
};

// ── ACTUALIZAR ESTADO REPORTE (admin) + notificar usuario ─────────
const actualizarReporte = async (req, res) => {
  const { id_usuario: id_admin } = req.usuario;
  const { id } = req.params;
  const { estado, respuesta } = req.body;

  const estadosValidos = ['pendiente', 'en_revision', 'resuelto'];
  if (estado && !estadosValidos.includes(estado)) {
    return res.status(400).json({ message: 'Estado inválido.' });
  }

  try {
    // Get report info to notify the user
    const reporteRes = await pool.query(
      `SELECT r.id_usuario, r.asunto, r.estado AS estado_anterior,
              u.nombre_completo
       FROM pienda_empleo.reportes r
       JOIN pienda_empleo.usuarios u ON u.id_usuario = r.id_usuario
       WHERE r.id_reporte = $1`,
      [id]
    );

    if (reporteRes.rows.length === 0) {
      return res.status(404).json({ message: 'Reporte no encontrado.' });
    }

    const reporte = reporteRes.rows[0];

    // Update report
    await pool.query(
      `UPDATE pienda_empleo.reportes
       SET leido = TRUE,
           estado = COALESCE($1, estado),
           respuesta = COALESCE($2, respuesta)
       WHERE id_reporte = $3`,
      [estado || null, respuesta || null, id]
    );

    // Send notification message to user if status changed or there's a response
    if ((estado && estado !== reporte.estado_anterior) || respuesta) {
      const estadoLabel = estado === 'en_revision' ? 'En Revisión' : estado === 'resuelto' ? 'Resuelto' : 'Pendiente';
      const textoBase = estado && estado !== reporte.estado_anterior
        ? `📋 Tu reporte "${reporte.asunto}" cambió de estado a: *${estadoLabel}*.`
        : '';
      const textoRespuesta = respuesta ? `\n\n💬 Respuesta del equipo PiendaEmpleo:\n${respuesta}` : '';
      const texto = textoBase + textoRespuesta;

      if (texto.trim()) {
        await pool.query(
          `INSERT INTO pienda_empleo.mensajes
             (id_emisor, id_receptor, contenido_texto, tipo_accion_rapida, es_accion_inteligente)
           VALUES ($1, $2, $3, 'RESPUESTA_REPORTE', TRUE)`,
          [id_admin, reporte.id_usuario, texto.trim()]
        ).catch(err => console.error('Error notificando usuario:', err.message));
      }
    }

    return res.status(200).json({ message: 'Reporte actualizado y usuario notificado.' });
  } catch (error) {
    console.error('Error actualizando reporte:', error.message);
    return res.status(500).json({ message: 'Error al actualizar el reporte.' });
  }
};

// ── CONTAR NO LEÍDOS (admin) ──────────────────────────────────────
const contarNoLeidos = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*) AS total FROM pienda_empleo.reportes WHERE leido = FALSE`
    );
    return res.status(200).json({ no_leidos: parseInt(result.rows[0].total) });
  } catch (error) {
    return res.status(500).json({ message: 'Error.' });
  }
};

// ── MIS REPORTES (usuario ve los suyos) ──────────────────────────
const misReportes = async (req, res) => {
  const { id_usuario } = req.usuario;
  try {
    const result = await pool.query(
      `SELECT id_reporte, asunto, descripcion, tipo, estado, leido, respuesta, creado_en
       FROM pienda_empleo.reportes
       WHERE id_usuario = $1
       ORDER BY creado_en DESC`,
      [id_usuario]
    );
    return res.status(200).json({ reportes: result.rows });
  } catch (error) {
    console.error('Error obteniendo mis reportes:', error.message);
    return res.status(500).json({ message: 'Error al obtener los reportes.' });
  }
};

module.exports = { enviarReporte, listarReportes, actualizarReporte, contarNoLeidos, misReportes };
