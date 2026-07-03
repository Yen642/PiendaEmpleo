const pool = require('../db');

// ── ENVIAR MENSAJE ─────────────────────────────────────────────────
const enviarMensaje = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id_receptor, contenido_texto, tipo_accion_rapida, es_accion_inteligente, id_postulacion } = req.body;

  if (!id_receptor || !contenido_texto?.trim()) {
    return res.status(400).json({ message: 'Receptor y contenido son obligatorios.' });
  }

  try {
    const receptorRes = await pool.query(
      'SELECT id_usuario, nombre_completo FROM pienda_empleo.usuarios WHERE id_usuario = $1',
      [id_receptor]
    );
    if (receptorRes.rows.length === 0) {
      return res.status(404).json({ message: 'El destinatario no existe.' });
    }

    const result = await pool.query(
      `INSERT INTO pienda_empleo.mensajes
         (id_postulacion, id_emisor, id_receptor, contenido_texto,
          es_accion_inteligente, tipo_accion_rapida, leido)
       VALUES ($1, $2, $3, $4, $5, $6, FALSE)
       RETURNING id_mensaje, contenido_texto, tipo_accion_rapida,
                 es_accion_inteligente, leido, fecha_envio`,
      [
        id_postulacion || null,
        id_usuario,
        id_receptor,
        contenido_texto.trim(),
        es_accion_inteligente || false,
        tipo_accion_rapida || null,
      ]
    );

    return res.status(201).json({
      message: 'Mensaje enviado.',
      mensaje: {
        ...result.rows[0],
        id_emisor: id_usuario,
        id_receptor,
        nombre_receptor: receptorRes.rows[0].nombre_completo,
      },
    });
  } catch (error) {
    console.error('Error al enviar mensaje:', error.message);
    return res.status(500).json({ message: 'Error al enviar el mensaje.' });
  }
};

// ── MIS CONVERSACIONES (lista de contactos) ────────────────────────
const misConversaciones = async (req, res) => {
  const { id_usuario } = req.usuario;

  try {
    // Get last message per conversation partner
    const result = await pool.query(
      `SELECT DISTINCT ON (otro_usuario)
        otro_usuario AS id_otro,
        nombre_otro,
        ultimo_mensaje,
        ultima_fecha,
        no_leidos
       FROM (
         SELECT
           CASE WHEN m.id_emisor = $1 THEN m.id_receptor ELSE m.id_emisor END AS otro_usuario,
           CASE WHEN m.id_emisor = $1 THEN re.nombre_completo ELSE em.nombre_completo END AS nombre_otro,
           m.contenido_texto AS ultimo_mensaje,
           m.fecha_envio AS ultima_fecha,
           (SELECT COUNT(*) FROM pienda_empleo.mensajes sub
            WHERE sub.id_emisor = CASE WHEN m.id_emisor = $1 THEN m.id_receptor ELSE m.id_emisor END
              AND sub.id_receptor = $1 AND sub.leido = FALSE) AS no_leidos
         FROM pienda_empleo.mensajes m
         JOIN pienda_empleo.usuarios em ON em.id_usuario = m.id_emisor
         JOIN pienda_empleo.usuarios re ON re.id_usuario = m.id_receptor
         WHERE m.id_emisor = $1 OR m.id_receptor = $1
         ORDER BY m.fecha_envio DESC
       ) sub2
       ORDER BY otro_usuario, ultima_fecha DESC`,
      [id_usuario]
    );

    return res.status(200).json({ conversaciones: result.rows });
  } catch (error) {
    console.error('Error al obtener conversaciones:', error.message);
    return res.status(500).json({ message: 'Error al obtener conversaciones.' });
  }
};

// ── MENSAJES DE UNA CONVERSACIÓN ───────────────────────────────────
const getConversacion = async (req, res) => {
  const { id_usuario } = req.usuario;
  const { id_otro } = req.params;

  try {
    const result = await pool.query(
      `SELECT m.id_mensaje, m.contenido_texto, m.tipo_accion_rapida,
              m.es_accion_inteligente, m.leido, m.fecha_envio,
              m.id_emisor, m.id_receptor,
              em.nombre_completo AS nombre_emisor,
              re.nombre_completo AS nombre_receptor
       FROM pienda_empleo.mensajes m
       JOIN pienda_empleo.usuarios em ON em.id_usuario = m.id_emisor
       JOIN pienda_empleo.usuarios re ON re.id_usuario = m.id_receptor
       WHERE (m.id_emisor = $1 AND m.id_receptor = $2)
          OR (m.id_emisor = $2 AND m.id_receptor = $1)
       ORDER BY m.fecha_envio ASC`,
      [id_usuario, id_otro]
    );

    // Mark as read
    await pool.query(
      `UPDATE pienda_empleo.mensajes SET leido = TRUE
       WHERE id_emisor = $2 AND id_receptor = $1 AND leido = FALSE`,
      [id_usuario, id_otro]
    );

    return res.status(200).json({ mensajes: result.rows });
  } catch (error) {
    console.error('Error al obtener conversación:', error.message);
    return res.status(500).json({ message: 'Error al obtener la conversación.' });
  }
};

// ── MIS MENSAJES (legacy flat list) ───────────────────────────────
const misMensajes = async (req, res) => {
  const { id_usuario } = req.usuario;

  try {
    const result = await pool.query(
      `SELECT m.id_mensaje, m.contenido_texto, m.tipo_accion_rapida,
              m.es_accion_inteligente, m.leido, m.fecha_envio,
              m.id_emisor, m.id_receptor,
              em.nombre_completo AS nombre_emisor,
              re.nombre_completo AS nombre_receptor
       FROM pienda_empleo.mensajes m
       JOIN pienda_empleo.usuarios em ON em.id_usuario = m.id_emisor
       JOIN pienda_empleo.usuarios re ON re.id_usuario = m.id_receptor
       WHERE m.id_emisor = $1 OR m.id_receptor = $1
       ORDER BY m.fecha_envio DESC
       LIMIT 50`,
      [id_usuario]
    );

    await pool.query(
      `UPDATE pienda_empleo.mensajes SET leido = TRUE
       WHERE id_receptor = $1 AND leido = FALSE`,
      [id_usuario]
    );

    return res.status(200).json({ mensajes: result.rows, total: result.rows.length });
  } catch (error) {
    console.error('Error al obtener mensajes:', error.message);
    return res.status(500).json({ message: 'Error al obtener los mensajes.' });
  }
};

// ── CONTAR NO LEIDOS ───────────────────────────────────────────────
const contarNoLeidos = async (req, res) => {
  const { id_usuario } = req.usuario;
  try {
    const result = await pool.query(
      `SELECT COUNT(*) AS total FROM pienda_empleo.mensajes
       WHERE id_receptor = $1 AND leido = FALSE`,
      [id_usuario]
    );
    return res.status(200).json({ no_leidos: parseInt(result.rows[0].total) });
  } catch (error) {
    return res.status(500).json({ message: 'Error al contar mensajes.' });
  }
};

// ── AUTO-LIMPIEZA: eliminar mensajes > 30 días ─────────────────────
const limpiarMensajesAntiguos = async () => {
  try {
    const result = await pool.query(
      `DELETE FROM pienda_empleo.mensajes
       WHERE fecha_envio < NOW() - INTERVAL '30 days'`
    );
    console.log(`🧹 Mensajes antiguos eliminados: ${result.rowCount}`);
  } catch (error) {
    console.error('Error en limpieza de mensajes:', error.message);
  }
};

module.exports = { enviarMensaje, misMensajes, misConversaciones, getConversacion, contarNoLeidos, limpiarMensajesAntiguos };
