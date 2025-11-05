const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verificarToken } = require('../middleware/auth');

// Rutas públicas (sin autenticación)
router.post('/registro/aprendiz', authController.registrarAprendiz);
router.post('/login', authController.login);

// Rutas protegidas (requieren autenticación)
router.get('/perfil', verificarToken, authController.obtenerPerfil);

module.exports = router;