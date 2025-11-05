const jwt = require('jsonwebtoken');

// Verificar si el usuario está autenticado
const verificarToken = (req, res, next) => {
  // El token viene en el header: Authorization: Bearer TOKEN
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      error: 'Acceso denegado. No se proporcionó token.' 
    });
  }

  try {
    // Verificar y decodificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded; // Guardar info del usuario en la request
    next();
  } catch (error) {
    return res.status(403).json({ 
      error: 'Token inválido o expirado' 
    });
  }
};

module.exports = { verificarToken };