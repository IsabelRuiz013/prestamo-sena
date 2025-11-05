const express = require('express');
const router = express.Router();
const prestamoController = require('../controllers/prestamoController');
const { verificarToken } = require('../middleware/auth');
const { soloTIC, puedenSolicitarPrestamo } = require('../middleware/roleCheck');

// Rutas para aprendices y profesores
router.post('/solicitar', verificarToken, puedenSolicitarPrestamo, prestamoController.solicitarPrestamo);
router.get('/mis-prestamos', verificarToken, prestamoController.misPrestamos);

// Rutas solo para TIC
router.get('/pendientes', verificarToken, soloTIC, prestamoController.prestamosPendientes);
router.put('/aprobar/:id_prestamo', verificarToken, soloTIC, prestamoController.aprobarPrestamo);
router.put('/rechazar/:id_prestamo', verificarToken, soloTIC, prestamoController.rechazarPrestamo);

module.exports = router;