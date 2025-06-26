const jwt = require('jsonwebtoken');

// Función para generar un JWT
const generateToken = (id, role, cedula, responsableId) => {
    return jwt.sign(
        { id, role, cedula, responsableId }, // Payload del token
        process.env.JWT_SECRET, // Secreto del JWT desde .env
        { expiresIn: process.env.JWT_EXPIRES_IN } // Tiempo de expiración
    );
};

// Función para verificar un JWT
const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        // console.error('Error al verificar token:', error.message);
        return null; // Token inválido o expirado
    }
};

module.exports = {
    generateToken,
    verifyToken
};