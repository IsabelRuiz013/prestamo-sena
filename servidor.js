const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors()); // Permitir peticiones desde otros dominios
app.use(express.json()); // Para leer JSON en req.body
app.use(express.urlencoded({ extended: true })); // Para leer datos de formularios

// Servir archivos estáticos (HTML, CSS, JS del frontend)
app.use(express.static('public'));

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const prestamoRoutes = require('./routes/prestamoRoutes');
const portatilRoutes = require('./routes/portatilRoutes');

// Usar rutas
app.use('/api/auth', authRoutes);
app.use('/api/prestamos', prestamoRoutes);
app.use('/api/portatiles', portatilRoutes);

// Ruta raíz
app.get('/', (req, res) => {
  res.send(`
    <h1>API Sistema de Préstamo de Portátiles SENA</h1>
    <p>Servidor corriendo correctamente </p>
    <h3>Endpoints disponibles:</h3>
    <ul>
      <li>POST /api/auth/registro/aprendiz - Registrar aprendiz</li>
      <li>POST /api/auth/login - Iniciar sesión</li>
      <li>GET /api/auth/perfil - Ver perfil (requiere token)</li>
      <li>POST /api/prestamos/solicitar - Solicitar préstamo</li>
      <li>GET /api/prestamos/mis-prestamos - Ver mis préstamos</li>
      <li>GET /api/portatiles/disponibles - Ver portátiles disponibles</li>
    </ul>
  `);
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(` Ambiente: ${process.env.NODE_ENV || 'development'}`);
});