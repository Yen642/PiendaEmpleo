const pool = require('../db');
const bcrypt = require('bcryptjs');

// ── LISTAR TODOS LOS USUARIOS ─────────────────────────────────────
const listarUsuarios = async (req, res) => {
  const { buscar, rol, pagina = 1, limite = 20 } = req.query;
  const offset = (parseInt(pagina) - 1) * parseInt(limite);

  try {
    let whereClause = 'WHERE 1=1';
    const params = [];
    let idx = 1;

    if (buscar) {
      whereClause += ` AND (u.nombre_completo ILIKE $${idx} OR u.celular ILIKE $${idx} OR u.correo_electronico ILIKE $${idx})`;
      params.push(`%${buscar}%`);
      idx++;
    }

    if (rol) {
      whereClause += ` AND u.rol = $${idx}`;
      params.push(rol);
      idx++;
    }

    const countRes = await pool.query(
      `SELECT COUNT(*) FROM pienda_empleo.usuarios u ${whereClause}`,
      params
    );
    const total = parseInt(countRes.rows[0].count);

    const result = await pool.query(
      `SELECT
        u.id_usuario, u.nombre_completo, u.celular, u.correo_electronico,
        u.rol, u.fecha_registro,
        p.barrio_vereda, p.direccion_residencia, p.disponibilidad, p.foto_perfil,
        (SELECT COUNT(*) FROM pienda_empleo.postulaciones po WHERE po.id_aspirante = u.id_usuario) AS total_postulaciones,
        (SELECT COUNT(*) FROM pienda_empleo.vacantes v WHERE v.id_empleador = u.id_usuario) AS total_vacantes
       FROM pienda_empleo.usuarios u
       LEFT JOIN pienda_empleo.perfiles p ON p.id_usuario = u.id_usuario
       ${whereClause}
       ORDER BY u.fecha_registro DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, parseInt(limite), offset]
    );

    return res.status(200).json({
      usuarios: result.rows,
      total,
      pagina: parseInt(pagina),
      totalPaginas: Math.ceil(total / parseInt(limite)),
    });
  } catch (error) {
    console.error('Error listando usuarios:', error.message);
    return res.status(500).json({ message: 'Error al obtener los usuarios.' });
  }
};

// ── OBTENER UN USUARIO ────────────────────────────────────────────
const obtenerUsuario = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT u.id_usuario, u.nombre_completo, u.celular, u.correo_electronico, u.rol, u.fecha_registro,
              p.barrio_vereda, p.direccion_residencia, p.disponibilidad
       FROM pienda_empleo.usuarios u
       LEFT JOIN pienda_empleo.perfiles p ON p.id_usuario = u.id_usuario
       WHERE u.id_usuario = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Usuario no encontrado.' });
    return res.status(200).json({ usuario: result.rows[0] });
  } catch (error) {
    console.error('Error obteniendo usuario:', error.message);
    return res.status(500).json({ message: 'Error al obtener el usuario.' });
  }
};

// ── CREAR USUARIO (desde admin) ───────────────────────────────────
const crearUsuario = async (req, res) => {
  const { id_usuario: id_admin } = req.usuario;
  const { nombre_completo, celular, correo_electronico, contrasena, rol, direccion_residencia, barrio_vereda } = req.body;

  const rolesValidos = ['Buscador', 'Comerciante', 'Administrador'];
  if (!nombre_completo || !celular || !contrasena || !rol) {
    return res.status(400).json({ message: 'Nombre, celular, contraseña y rol son obligatorios.' });
  }
  if (!rolesValidos.includes(rol)) {
    return res.status(400).json({ message: 'Rol inválido.' });
  }

  const celularLimpio = celular.replace(/\s/g, '').replace('+57', '');

  try {
    const existe = await pool.query(
      'SELECT id_usuario FROM pienda_empleo.usuarios WHERE celular = $1',
      [celularLimpio]
    );
    if (existe.rows.length > 0) return res.status(409).json({ message: 'El celular ya está registrado.' });

    const hash = await bcrypt.hash(contrasena, 10);
    const nuevoRes = await pool.query(
      `INSERT INTO pienda_empleo.usuarios (nombre_completo, celular, correo_electronico, contrasena_hash, rol)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id_usuario, nombre_completo, celular, correo_electronico, rol, fecha_registro`,
      [nombre_completo.trim(), celularLimpio, correo_electronico?.trim() || null, hash, rol]
    );

    const nuevo = nuevoRes.rows[0];

    // Create profile
    await pool.query(
      `INSERT INTO pienda_empleo.perfiles (id_usuario, direccion_residencia, barrio_vereda)
       VALUES ($1, $2, $3)`,
      [nuevo.id_usuario, direccion_residencia || '', barrio_vereda || '']
    );

    // Log action
    await pool.query(
      `INSERT INTO pienda_empleo.admin_logs (id_admin, accion, descripcion)
       VALUES ($1, 'CREAR_USUARIO', $2)`,
      [id_admin, `Creó el usuario "${nombre_completo}" con rol ${rol}`]
    ).catch(() => {});

    return res.status(201).json({ message: 'Usuario creado exitosamente.', usuario: nuevo });
  } catch (error) {
    console.error('Error creando usuario:', error.message);
    return res.status(500).json({ message: 'Error al crear el usuario.' });
  }
};

// ── EDITAR USUARIO ────────────────────────────────────────────────
const editarUsuario = async (req, res) => {
  const { id_usuario: id_admin } = req.usuario;
  const { id } = req.params;
  const { nombre_completo, correo_electronico, rol, nueva_contrasena, barrio_vereda, direccion_residencia } = req.body;

  const rolesValidos = ['Buscador', 'Comerciante', 'Administrador'];
  if (rol && !rolesValidos.includes(rol)) return res.status(400).json({ message: 'Rol inválido.' });

  try {
    let updateFields = [];
    const params = [];
    let idx = 1;

    if (nombre_completo) { updateFields.push(`nombre_completo = $${idx++}`); params.push(nombre_completo.trim()); }
    if (correo_electronico !== undefined) { updateFields.push(`correo_electronico = $${idx++}`); params.push(correo_electronico || null); }
    if (rol) { updateFields.push(`rol = $${idx++}`); params.push(rol); }
    if (nueva_contrasena) {
      const hash = await bcrypt.hash(nueva_contrasena, 10);
      updateFields.push(`contrasena_hash = $${idx++}`);
      params.push(hash);
    }

    if (updateFields.length > 0) {
      params.push(id);
      await pool.query(
        `UPDATE pienda_empleo.usuarios SET ${updateFields.join(', ')} WHERE id_usuario = $${idx}`,
        params
      );
    }

    // Update profile
    if (barrio_vereda !== undefined || direccion_residencia !== undefined) {
      await pool.query(
        `UPDATE pienda_empleo.perfiles SET
           barrio_vereda = COALESCE($1, barrio_vereda),
           direccion_residencia = COALESCE($2, direccion_residencia)
         WHERE id_usuario = $3`,
        [barrio_vereda || null, direccion_residencia || null, id]
      );
    }

    // Log
    await pool.query(
      `INSERT INTO pienda_empleo.admin_logs (id_admin, accion, descripcion)
       VALUES ($1, 'EDITAR_USUARIO', $2)`,
      [id_admin, `Editó el usuario ID ${id}${rol ? `, nuevo rol: ${rol}` : ''}`]
    ).catch(() => {});

    const updated = await pool.query(
      `SELECT u.id_usuario, u.nombre_completo, u.celular, u.correo_electronico, u.rol, u.fecha_registro,
              p.barrio_vereda, p.direccion_residencia
       FROM pienda_empleo.usuarios u
       LEFT JOIN pienda_empleo.perfiles p ON p.id_usuario = u.id_usuario
       WHERE u.id_usuario = $1`,
      [id]
    );

    return res.status(200).json({ message: 'Usuario actualizado.', usuario: updated.rows[0] });
  } catch (error) {
    console.error('Error editando usuario:', error.message);
    return res.status(500).json({ message: 'Error al editar el usuario.' });
  }
};

// ── ELIMINAR USUARIO ──────────────────────────────────────────────
const eliminarUsuario = async (req, res) => {
  const { id_usuario: id_admin } = req.usuario;
  const { id } = req.params;

  if (parseInt(id) === id_admin) {
    return res.status(400).json({ message: 'No puedes eliminar tu propio usuario.' });
  }

  try {
    const userRes = await pool.query(
      'SELECT nombre_completo, rol FROM pienda_empleo.usuarios WHERE id_usuario = $1',
      [id]
    );
    if (userRes.rows.length === 0) return res.status(404).json({ message: 'Usuario no encontrado.' });

    await pool.query('DELETE FROM pienda_empleo.usuarios WHERE id_usuario = $1', [id]);

    await pool.query(
      `INSERT INTO pienda_empleo.admin_logs (id_admin, accion, descripcion)
       VALUES ($1, 'ELIMINAR_USUARIO', $2)`,
      [id_admin, `Eliminó al usuario "${userRes.rows[0].nombre_completo}" (${userRes.rows[0].rol})`]
    ).catch(() => {});

    return res.status(200).json({ message: 'Usuario eliminado exitosamente.' });
  } catch (error) {
    console.error('Error eliminando usuario:', error.message);
    return res.status(500).json({ message: 'Error al eliminar el usuario.' });
  }
};

// ── ESTADÍSTICAS GENERALES ────────────────────────────────────────
const getEstadisticas = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE rol = 'Buscador') AS total_buscadores,
        COUNT(*) FILTER (WHERE rol = 'Comerciante') AS total_comerciantes,
        COUNT(*) FILTER (WHERE rol = 'Administrador') AS total_admins,
        COUNT(*) AS total_usuarios
      FROM pienda_empleo.usuarios
    `);

    const vacantes = await pool.query(`
      SELECT COUNT(*) AS total_vacantes,
             COUNT(*) FILTER (WHERE activa = TRUE) AS vacantes_activas
      FROM pienda_empleo.vacantes
    `);

    const postulaciones = await pool.query(
      'SELECT COUNT(*) AS total FROM pienda_empleo.postulaciones'
    );

    return res.status(200).json({
      usuarios: result.rows[0],
      vacantes: vacantes.rows[0],
      postulaciones: postulaciones.rows[0],
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error.message);
    return res.status(500).json({ message: 'Error al obtener estadísticas.' });
  }
};

// ── LISTAR TODAS LAS VACANTES (admin) ────────────────────────────
const listarTodasVacantes = async (req, res) => {
  const { buscar, activa, pagina = 1, limite = 20 } = req.query;
  const offset = (parseInt(pagina) - 1) * parseInt(limite);

  try {
    let where = 'WHERE 1=1';
    const params = [];
    let idx = 1;

    if (buscar) {
      where += ` AND (v.titulo_empleo ILIKE $${idx} OR v.nombre_negocio ILIKE $${idx} OR v.sector_zona ILIKE $${idx})`;
      params.push(`%${buscar}%`); idx++;
    }
    if (activa !== undefined && activa !== '') {
      where += ` AND v.activa = $${idx++}`;
      params.push(activa === 'true');
    }

    const countRes = await pool.query(`SELECT COUNT(*) FROM pienda_empleo.vacantes v ${where}`, params);
    const total = parseInt(countRes.rows[0].count);

    const result = await pool.query(
      `SELECT v.id_vacante, v.titulo_empleo, v.nombre_negocio, v.sector_zona, v.es_urgente, v.activa,
              v.cupos_disponibles, v.fecha_publicacion,
              u.id_usuario, u.nombre_completo, u.celular,
              (SELECT COUNT(*) FROM pienda_empleo.postulaciones p WHERE p.id_vacante = v.id_vacante) AS total_postulados
       FROM pienda_empleo.vacantes v
       JOIN pienda_empleo.usuarios u ON u.id_usuario = v.id_empleador
       ${where}
       ORDER BY v.fecha_publicacion DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, parseInt(limite), offset]
    );

    return res.status(200).json({ vacantes: result.rows, total, pagina: parseInt(pagina), totalPaginas: Math.ceil(total / parseInt(limite)) });
  } catch (error) {
    console.error('Error listando vacantes:', error.message);
    return res.status(500).json({ message: 'Error al obtener las vacantes.' });
  }
};

module.exports = { listarUsuarios, obtenerUsuario, crearUsuario, editarUsuario, eliminarUsuario, getEstadisticas, listarTodasVacantes };
