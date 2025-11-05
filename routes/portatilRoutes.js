const express = require('express');
const router = express.Router();
const portatilController = require('../controllers/portatilController');
const { verificarToken } = require('../middleware/auth');
const { soloTIC, soloAdmin } = require('../middleware/roleCheck');

// Cualquier usuario autenticado puede ver disponibles
router.get('/disponibles', verificarToken, portatilController.listarDisponibles);

// Solo TIC y Admin pueden ver todos
router.get('/todos', verificarToken, portatilController.listarTodos);

// Solo TIC puede crear y actualizar
router.post('/crear', verificarToken, soloTIC, portatilController.crearPortatil);
router.put('/estado/:id_portatil', verificarToken, soloTIC, portatilController.actualizarEstado);

module.exports = router;