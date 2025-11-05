const { query } = require('../config/database');
const bcrypt = require('bcrypt');


class Aprendiz {
  // Crear un nuevo aprendiz
  static async crear(datos) {
    const { numero_documento, tipo_documento, nombre, apellido, email, 
            telefono, ficha, programa_formacion, password } = datos;
    
    // Hashear la contraseña
    const password_hash = await bcrypt.hash(password, 10);
    
    const sql = `
      INSERT INTO aprendices 
      (numero_documento, tipo_documento, nombre, apellido, email, telefono, 
       ficha, programa_formacion, password_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id_aprendiz, numero_documento, nombre, apellido, email
    `;
    
    const result = await query(sql, [
      numero_documento, tipo_documento, nombre, apellido, email,
      telefono, ficha, programa_formacion, password_hash
    ]);
    
    return result.rows[0];
  }

  // Buscar por email
  static async buscarPorEmail(email) {
    const sql = 'SELECT * FROM aprendices WHERE email = $1';
    const result = await query(sql, [email]);
    return result.rows[0];
  }

  // Buscar por documento
  static async buscarPorDocumento(numero_documento) {
    const sql = 'SELECT * FROM aprendices WHERE numero_documento = $1';
    const result = await query(sql, [numero_documento]);
    return result.rows[0];
  }

  // Validar contraseña
  static async validarPassword(password, password_hash) {
    return await bcrypt.compare(password, password_hash);
  }

  // Actualizar información
  static async actualizar(id_aprendiz, datos) {
    const { nombre, apellido, telefono, email } = datos;
    const sql = `
      UPDATE aprendices 
      SET nombre = $1, apellido = $2, telefono = $3, email = $4
      WHERE id_aprendiz = $5
      RETURNING *
    `;
    const result = await query(sql, [nombre, apellido, telefono, email, id_aprendiz]);
    return result.rows[0];
  }

  // Obtener préstamos de un aprendiz
  static async obtenerPrestamos(id_aprendiz) {
    const sql = `
      SELECT p.*, po.codigo_inventario, po.marca, po.modelo
      FROM prestamos p
      JOIN portatiles po ON p.id_portatil = po.id_portatil
      WHERE p.tipo_solicitante = 'aprendiz' AND p.id_solicitante = $1
      ORDER BY p.fecha_solicitud DESC
    `;
    const result = await query(sql, [id_aprendiz]);
    return result.rows;
  }
}

module.exports = Aprendiz;