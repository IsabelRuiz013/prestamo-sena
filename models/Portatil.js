const { query } = require('../config/database');

class Portatil {
  // Obtener portátiles disponibles
  static async obtenerDisponibles() {
    const sql = `
      SELECT * FROM portatiles 
      WHERE estado = 'disponible'
      ORDER BY codigo_inventario
    `;
    const result = await query(sql);
    return result.rows;
  }

  // Obtener todos los portátiles
  static async obtenerTodos() {
    const sql = 'SELECT * FROM portatiles ORDER BY codigo_inventario';
    const result = await query(sql);
    return result.rows;
  }

  // Crear portátil
  static async crear(datos) {
    const { codigo_inventario, marca, modelo, serial, especificaciones, ubicacion } = datos;
    const sql = `
      INSERT INTO portatiles 
      (codigo_inventario, marca, modelo, serial, especificaciones, ubicacion)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const result = await query(sql, [
      codigo_inventario, marca, modelo, serial, especificaciones, ubicacion
    ]);
    return result.rows[0];
  }

  // Actualizar estado
  static async actualizarEstado(id_portatil, estado, observaciones = null) {
    const sql = `
      UPDATE portatiles 
      SET estado = $2, observaciones = $3
      WHERE id_portatil = $1
      RETURNING *
    `;
    const result = await query(sql, [id_portatil, estado, observaciones]);
    return result.rows[0];
  }
}

module.exports = Portatil;