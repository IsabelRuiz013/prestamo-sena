const Aprendiz = require('../models/Aprendiz');
const Funcionario = require('../models/Funcionario');
const jwt = require('jsonwebtoken');

// Registrar aprendiz
const registrarAprendiz = async (req, res) => {
  try {
    const { email, numero_documento } = req.body;

    // Verificar si ya existe
    const existeEmail = await Aprendiz.buscarPorEmail(email);
    if (existeEmail) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    const existeDoc = await Aprendiz.buscarPorDocumento(numero_documento);
    if (existeDoc) {
      return res.status(400).json({ error: 'El documento ya está registrado' });
    }

    // Crear aprendiz
    const nuevoAprendiz = await Aprendiz.crear(req.body);

    res.status(201).json({
      mensaje: 'Aprendiz registrado exitosamente',
      aprendiz: nuevoAprendiz
    });
  } catch (error) {
    console.error('Error al registrar aprendiz:', error);
    res.status(500).json({ error: 'Error al registrar aprendiz' });
  }
};

// Login unificado (aprendices y funcionarios)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar primero en aprendices
    let usuario = await Aprendiz.buscarPorEmail(email);
    let tipo = 'aprendiz';
    let rol = 'aprendiz';

    // Si no es aprendiz, buscar en funcionarios
    if (!usuario) {
      usuario = await Funcionario.buscarPorEmail(email);
      tipo = 'funcionario';
      rol = usuario?.nombre_rol;
    }

    // Si no existe el usuario
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar si está activo
    if (usuario.estado !== 'activo') {
      return res.status(401).json({ error: 'Usuario inactivo o sancionado' });
    }

    // Validar contraseña
    const passwordValido = tipo === 'aprendiz' 
      ? await Aprendiz.validarPassword(password, usuario.password_hash)
      : await Funcionario.validarPassword(password, usuario.password_hash);

    if (!passwordValido) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        id: tipo === 'aprendiz' ? usuario.id_aprendiz : usuario.id_funcionario,
        email: usuario.email,
        tipo: tipo,
        rol: rol,
        nombre: usuario.nombre,
        apellido: usuario.apellido
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' } // Token válido por 8 horas
    );

    res.json({
      mensaje: 'Login exitoso',
      token: token,
      usuario: {
        id: tipo === 'aprendiz' ? usuario.id_aprendiz : usuario.id_funcionario,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        tipo: tipo,
        rol: rol
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};

// Obtener perfil del usuario autenticado
const obtenerPerfil = async (req, res) => {
  try {
    const { id, tipo } = req.usuario;

    let usuario;
    if (tipo === 'aprendiz') {
      usuario = await Aprendiz.buscarPorDocumento(
        (await query('SELECT numero_documento FROM aprendices WHERE id_aprendiz = $1', [id])).rows[0].numero_documento
      );
    } else {
      usuario = await Funcionario.buscarPorEmail(req.usuario.email);
    }

    // No enviar el password_hash
    delete usuario.password_hash;

    res.json({ usuario });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({ error: 'Error al obtener perfil' });
  }
};

module.exports = {
  registrarAprendiz,
  login,
  obtenerPerfil
};