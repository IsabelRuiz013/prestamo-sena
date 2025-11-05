const { query } = require('../config/database');
const bcrypt = require('bcrypt');

class Funcionario {
  // Crear un nuevo funcionario
  static async crear(datos) {
    const { numero_documento, tipo_documento, nombre, apellido, email, 
            telefono, id_rol, area, password } = datos;
    
    const password_hash = await bcrypt.hash(password, 10);
    
    const sql = `
      INSERT INTO funcionarios 
      (numero_documento, tipo_documento, nombre, apellido, email, telefono, 
       id_rol, area, password_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id_funcionario, numero_documento, nombre, apellido, email
    `;
    
    const result = await query(sql, [
      numero_documento, tipo_documento, nombre, apellido, email,
      telefono, id_rol, area, password_hash
    ]);
    
    return result.rows[0];
  }

  // Buscar por email con información del rol
  static async buscarPorEmail(email) {
    const sql = `
      SELECT f.*, r.nombre_rol, r.permisos
      FROM funcionarios f
      JOIN roles r ON f.id_rol = r.id_rol
      WHERE f.email = $1
    `;
    const result = await query(sql, [email]);
    return result.rows[0];
  }

  // Validar contraseña
  static async validarPassword(password, password_hash) {
    return await bcrypt.compare(password, password_hash);
  }

  // Obtener todos los funcionarios
  static async obtenerTodos() {
    const sql = `
      SELECT f.id_funcionario, f.numero_documento, f.nombre, f.apellido, 
             f.email, f.telefono, f.area, f.estado, r.nombre_rol
      FROM funcionarios f
      JOIN roles r ON f.id_rol = r.id_rol
      ORDER BY f.nombre
    `;
    const result = await query(sql);
    return result.rows;
  }
}

module.exports = Funcionario;