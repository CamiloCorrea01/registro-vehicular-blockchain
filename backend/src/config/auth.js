const jwt = require('jsonwebtoken');

// Función para generar un JWT
const generateToken = (id, role, cedula, responsableId) => {
    return jwt.sign(
        { id, role, cedula, responsableId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );
};

// Función para verificar un JWT
const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
    generateToken,
    verifyToken
};