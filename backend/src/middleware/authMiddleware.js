const { verifyToken } = require('../config/auth');
const User = require('../models/User');

/**
 * Middleware que exige un JWT válido.
 * Acepta el parámetro de id como  id, _id  o  userId  para ser tolerante a
 * distintos formatos al firmar el token.
 */
const protect = async (req, res, next) => {
  // ── 1)  Extraer el token ────────────────────────────────────────────────────
  if (
    !req.headers.authorization ||
    !req.headers.authorization.startsWith('Bearer ')
  ) {
    return res.status(401).json({ message: 'No autorizado, no hay token.' });
  }
  const token = req.headers.authorization.split(' ')[1];

  try {

    // Temporal: Añade este console.log para verificar el JWT_SECRET en el middleware
        console.log('AuthMiddleware está usando JWT_SECRET como:', process.env.JWT_SECRET);

    // ── 2)  Verificar y decodificar ───────────────────────────────────────────
    const decoded = verifyToken(token); // ← lanza si expira o es inválido

    // admite id | _id | userId
    const userId = decoded.id || decoded._id || decoded.userId;
    if (!userId) {
      return res
        .status(401)
        .json({ message: 'Token sin identificador de usuario.' });
    }

    // ── 3)  Buscar el usuario en la BD ───────────────────────────────────────
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res
        .status(401)
        .json({ message: 'No autorizado, usuario no encontrado.' });
    }

    req.user = user; // ¡Ya autenticado!
    next();
  } catch (err) {
    console.error('Error en autenticación:', err.message);
    return res
      .status(401)
      .json({ message: 'No autorizado, token inválido o expirado.' });
  }
};

/**
 * Middleware generador para autorizar por rol.
 * Uso:   router.get('/ruta', protect, authorizeRole(['admin','usuario']),  ...)
 */
const authorizeRole = (roles) => (req, res, next) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: 'No autorizado, usuario no autenticado.' });
  }

  const allowed = Array.isArray(roles) ? roles : [roles];
  if (!allowed.includes(req.user.role)) {
    return res.status(403).json({
      message: `Acceso denegado. Se requiere el rol: ${allowed.join(' o ')}.`,
    });
  }
  next();
};

module.exports = { protect, authorizeRole };
