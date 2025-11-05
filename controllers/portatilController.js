const Portatil = require('../models/Portatil');

// Listar portátiles disponibles
const listarDisponibles = async (req, res) => {
  try {
    const portatiles = await Portatil.obtenerDisponibles();
    res.json({ portatiles });
  } catch (error) {
    console.error('Error al listar portátiles:', error);
    res.status(500).json({ error: 'Error al obtener portátiles' });
  }
};

// Listar todos los portátiles (solo TIC y Admin)
const listarTodos = async (req, res) => {
  try {
    const portatiles = await Portatil.obtenerTodos();
    res.json({ portatiles });
  } catch (error) {
    console.error('Error al listar portátiles:', error);
    res.status(500).json({ error: 'Error al obtener portátiles' });
  }
};

// Crear portátil (solo TIC)
const crearPortatil = async (req, res) => {
  try {
    const nuevoPortatil = await Portatil.crear(req.body);
    res.status(201).json({
      mensaje: 'Portátil registrado exitosamente',
      portatil: nuevoPortatil
    });
  } catch (error) {
    console.error('Error al crear portátil:', error);
    res.status(500).json({ error: 'Error al registrar portátil' });
  }
};

// Actualizar estado de portátil (solo TIC)
const actualizarEstado = async (req, res) => {
  try {
    const { id_portatil } = req.params;
    const { estado, observaciones } = req.body;

    const portatilActualizado = await Portatil.actualizarEstado(
      id_portatil, 
      estado, 
      observaciones
    );

    res.json({
      mensaje: 'Estado actualizado exitosamente',
      portatil: portatilActualizado
    });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(500).json({ error: 'Error al actualizar estado' });
  }
};

module.exports = {
  listarDisponibles,
  listarTodos,
  crearPortatil,
  actualizarEstado
};