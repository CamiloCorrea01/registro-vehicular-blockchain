const { verifyToken } = require('../config/auth');
const User = require('../models/User');

// Middleware para proteger rutas (verificar token)
const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Obtener token del header
            token = req.headers.authorization.split(' ')[1];

            // Verificar token y obtener el payload
            const decoded = verifyToken(token);

            if (!decoded) {
                return res.status(401).json({ message: 'No autorizado, token fallido o expirado.' });
            }

            // Adjuntar el usuario al objeto de solicitud (sin la contraseña)
            req.user = await User.findById(decoded.id).select('-password');
            if (!req.user) {
                return res.status(401).json({ message: 'No autorizado, usuario no encontrado.' });
            }

            next(); // Continuar a la siguiente función middleware/ruta

        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'No autorizado, token fallido.' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'No autorizado, no hay token.' });
    }
};

// Middleware para autorizar roles
const authorizeRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'No autorizado, usuario no autenticado.' });
        }

        // Asegurar que 'roles' es un array
        const allowedRoles = Array.isArray(roles) ? roles : [roles];

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: `Acceso denegado. Se requiere el rol: ${allowedRoles.join(' o ')}.` });
        }
        next();
    };
};

module.exports = {
    protect,
    authorizeRole
};
