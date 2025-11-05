const { query } = require('../config/database');

class Prestamo {
  // Crear solicitud de préstamo
  static async crear(datos) {
    const { tipo_solicitante, id_solicitante, id_portatil, 
            fecha_prestamo_inicio, fecha_prestamo_fin, motivo, ambiente } = datos;
    
    const sql = `
      INSERT INTO prestamos 
      (tipo_solicitante, id_solicitante, id_portatil, fecha_prestamo_inicio, 
       fecha_prestamo_fin, motivo, ambiente)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const result = await query(sql, [
      tipo_solicitante, id_solicitante, id_portatil, 
      fecha_prestamo_inicio, fecha_prestamo_fin, motivo, ambiente
    ]);
    
    return result.rows[0];
  }

  // Obtener préstamos pendientes (para TIC)
  static async obtenerPendientes() {
    const sql = `
      SELECT p.*, 
             CASE 
               WHEN p.tipo_solicitante = 'aprendiz' 
               THEN a.nombre || ' ' || a.apellido 
               ELSE f.nombre || ' ' || f.apellido 
             END as nombre_solicitante,
             po.codigo_inventario, po.marca, po.modelo
      FROM prestamos p
      LEFT JOIN aprendices a ON p.tipo_solicitante = 'aprendiz' 
                             AND p.id_solicitante = a.id_aprendiz
      LEFT JOIN funcionarios f ON p.tipo_solicitante = 'profesor' 
                               AND p.id_solicitante = f.id_funcionario
      JOIN portatiles po ON p.id_portatil = po.id_portatil
      WHERE p.estado = 'pendiente'
      ORDER BY p.fecha_solicitud ASC
    `;
    const result = await query(sql);
    return result.rows;
  }

  // Aprobar préstamo
  static async aprobar(id_prestamo, id_funcionario_aprueba) {
    const sql = `
      UPDATE prestamos 
      SET estado = 'aprobado', 
          id_funcionario_aprueba = $2,
          fecha_aprobacion = NOW()
      WHERE id_prestamo = $1
      RETURNING *
    `;
    const result = await query(sql, [id_prestamo, id_funcionario_aprueba]);
    return result.rows[0];
  }

  // Rechazar préstamo
  static async rechazar(id_prestamo, id_funcionario_aprueba, motivo_rechazo) {
    const sql = `
      UPDATE prestamos 
      SET estado = 'rechazado', 
          id_funcionario_aprueba = $2,
          motivo_rechazo = $3,
          fecha_aprobacion = NOW()
      WHERE id_prestamo = $1
      RETURNING *
    `;
    const result = await query(sql, [id_prestamo, id_funcionario_aprueba, motivo_rechazo]);
    return result.rows[0];
  }

  // Verificar disponibilidad
  static async verificarDisponibilidad(id_portatil, fecha_inicio, fecha_fin) {
    const sql = `
      SELECT verificar_disponibilidad($1, $2, $3) as disponible
    `;
    const result = await query(sql, [id_portatil, fecha_inicio, fecha_fin]);
    return result.rows[0].disponible;
  }
}

module.exports = Prestamo;