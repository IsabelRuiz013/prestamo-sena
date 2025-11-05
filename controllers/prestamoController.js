const Prestamo = require('../models/Prestamo');
const Portatil = require('../models/Portatil');

// Solicitar préstamo (aprendices y profesores)
const solicitarPrestamo = async (req, res) => {
  try {
    const { id_portatil, fecha_prestamo_inicio, fecha_prestamo_fin, motivo, ambiente } = req.body;
    const { id, tipo, rol } = req.usuario;

    // Validar fechas
    const fechaInicio = new Date(fecha_prestamo_inicio);
    const fechaFin = new Date(fecha_prestamo_fin);
    
    if (fechaInicio >= fechaFin) {
      return res.status(400).json({ error: 'La fecha de fin debe ser posterior a la de inicio' });
    }

    if (fechaInicio < new Date()) {
      return res.status(400).json({ error: 'No puedes solicitar préstamos en el pasado' });
    }

    // Verificar disponibilidad del equipo
    const disponible = await Prestamo.verificarDisponibilidad(
      id_portatil, 
      fecha_prestamo_inicio, 
      fecha_prestamo_fin
    );

    if (!disponible) {
      return res.status(400).json({ 
        error: 'El equipo no está disponible en las fechas solicitadas' 
      });
    }

    // Crear solicitud
    const tipo_solicitante = tipo === 'aprendiz' ? 'aprendiz' : 'profesor';
    const nuevoPrestamo = await Prestamo.crear({
      tipo_solicitante,
      id_solicitante: id,
      id_portatil,
      fecha_prestamo_inicio,
      fecha_prestamo_fin,
      motivo,
      ambiente
    });

    res.status(201).json({
      mensaje: 'Solicitud de préstamo creada exitosamente',
      prestamo: nuevoPrestamo
    });
  } catch (error) {
    console.error('Error al solicitar préstamo:', error);
    res.status(500).json({ error: 'Error al crear solicitud de préstamo' });
  }
};

// Ver mis préstamos
const misPrestamos = async (req, res) => {
  try {
    const { id, tipo } = req.usuario;

    let prestamos;
    if (tipo === 'aprendiz') {
      prestamos = await Aprendiz.obtenerPrestamos(id);
    } else {
      // Para profesores (similar lógica)
      const sql = `
        SELECT p.*, po.codigo_inventario, po.marca, po.modelo
        FROM prestamos p
        JOIN portatiles po ON p.id_portatil = po.id_portatil
        WHERE p.tipo_solicitante = 'profesor' AND p.id_solicitante = $1
        ORDER BY p.fecha_solicitud DESC
      `;
      const { query } = require('../config/database');
      const result = await query(sql, [id]);
      prestamos = result.rows;
    }

    res.json({ prestamos });
  } catch (error) {
    console.error('Error al obtener préstamos:', error);
    res.status(500).json({ error: 'Error al obtener préstamos' });
  }
};

// Aprobar préstamo (solo TIC)
const aprobarPrestamo = async (req, res) => {
  try {
    const { id_prestamo } = req.params;
    const id_funcionario = req.usuario.id;

    const prestamoAprobado = await Prestamo.aprobar(id_prestamo, id_funcionario);

    res.json({
      mensaje: 'Préstamo aprobado exitosamente',
      prestamo: prestamoAprobado
    });
  } catch (error) {
    console.error('Error al aprobar préstamo:', error);
    res.status(500).json({ error: 'Error al aprobar préstamo' });
  }
};

// Rechazar préstamo (solo TIC)
const rechazarPrestamo = async (req, res) => {
  try {
    const { id_prestamo } = req.params;
    const { motivo_rechazo } = req.body;
    const id_funcionario = req.usuario.id;

    if (!motivo_rechazo) {
      return res.status(400).json({ error: 'Debe proporcionar un motivo de rechazo' });
    }

    const prestamoRechazado = await Prestamo.rechazar(
      id_prestamo, 
      id_funcionario, 
      motivo_rechazo
    );

    res.json({
      mensaje: 'Préstamo rechazado',
      prestamo: prestamoRechazado
    });
  } catch (error) {
    console.error('Error al rechazar préstamo:', error);
    res.status(500).json({ error: 'Error al rechazar préstamo' });
  }
};

// Ver préstamos pendientes (solo TIC)
const prestamosPendientes = async (req, res) => {
  try {
    const prestamos = await Prestamo.obtenerPendientes();
    res.json({ prestamos });
  } catch (error) {
    console.error('Error al obtener préstamos pendientes:', error);
    res.status(500).json({ error: 'Error al obtener préstamos' });
  }
};

module.exports = {
  solicitarPrestamo,
  misPrestamos,
  aprobarPrestamo,
  rechazarPrestamo,
  prestamosPendientes
};
