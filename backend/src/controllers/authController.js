const User = require('../models/User');
const { generateToken } = require('../config/auth');

// @desc    Registrar un nuevo usuario
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { username, email, password, role, cedula, responsableId } = req.body;

    try {
        // Verificar si el usuario ya existe por username o email
        let userExists = await User.findOne({ $or: [{ username }, { email }] });

        if (userExists) {
            return res.status(400).json({ message: 'El usuario o email ya existe.' });
        }

        // Validar rol
        if (role && !['usuario', 'organismo_transito'].includes(role)) {
            return res.status(400).json({ message: 'Rol inválido.' });
        }

        // Crear el usuario
        const user = await User.create({
            username,
            email,
            password,
            role: role ? role.toLowerCase() : 'usuario', // Si no se especifica rol, por defecto es 'usuario'
            cedula: role === 'usuario' ? cedula : undefined, // Cédula solo para rol 'usuario'
            responsableId: role === 'organismo_transito' ? responsableId : undefined // ID para rol 'organismo_transito'
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                cedula: user.cedula,
                responsableId: user.responsableId,
                token: generateToken(user._id, user.role, user.cedula, user.responsableId)
            });
        } else {
            res.status(400).json({ message: 'Datos de usuario inválidos.' });
        }

    } catch (error) {
        console.error('Error al registrar usuario:', error.message);
        res.status(500).json({ message: 'Error del servidor al registrar usuario.' });
    }
};

// @desc    Autenticar un usuario y obtener token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Buscar usuario por email
        const user = await User.findOne({ email });

        // Verificar si el usuario existe y la contraseña es correcta
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                cedula: user.cedula,
                responsableId: user.responsableId,
                token: generateToken(user._id, user.role, user.cedula, user.responsableId)
            });
        } else {
            res.status(401).json({ message: 'Credenciales inválidas (email o contraseña incorrectos).' });
        }

    } catch (error) {
        console.error('Error al iniciar sesión:', error.message);
        res.status(500).json({ message: 'Error del servidor al iniciar sesión.' });
    }
};

module.exports = {
    registerUser,
    loginUser
};
