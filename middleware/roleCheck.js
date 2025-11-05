// Solo administradores educativos
const soloAdmin = (req, res, next) => {
  if (req.usuario.rol !== 'administrador_educativo') {
    return res.status(403).json({ 
      error: 'No tienes permisos. Solo administradores.' 
    });
  }
  next();
};

// Solo personal TIC
const soloTIC = (req, res, next) => {
  if (req.usuario.rol !== 'personal_tic') {
    return res.status(403).json({ 
      error: 'No tienes permisos. Solo personal TIC.' 
    });
  }
  next();
};

// Solo profesores
const soloProfesor = (req, res, next) => {
  if (req.usuario.rol !== 'profesor') {
    return res.status(403).json({ 
      error: 'No tienes permisos. Solo profesores.' 
    });
  }
  next();
};

// Profesores y aprendices (pueden solicitar préstamos)
const puedenSolicitarPrestamo = (req, res, next) => {
  if (req.usuario.tipo !== 'aprendiz' && req.usuario.rol !== 'profesor') {
    return res.status(403).json({ 
      error: 'No tienes permisos para solicitar préstamos.' 
    });
  }
  next();
};

module.exports = {
  soloAdmin,
  soloTIC,
  soloProfesor,
  puedenSolicitarPrestamo
};