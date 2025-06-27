const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/.+@.+\..+/, 'Por favor, ingrese un email válido'] // Validación básica de email con regex
    },
    password: {
        type: String,
        required: true,
        minlength: 6 // Mínimo 6 caracteres para la contraseña
    },
    role: {
        type: String,
        enum: ['usuario', 'organismo_transito'], // Roles permitidos
        default: 'usuario',
        set: (value) => value.toLowerCase() 
    },
    cedula: { // Añadir campo para la cédula, importante para el propietarioHash
        type: String,
        required: function() { return this.role === 'usuario'; }, // Requerido para usuarios 'comunes'
        unique: true,
        sparse: true, // Permite múltiples documentos con valor nulo para no-usuarios
        trim: true
    },
    responsableId: { // Para identificar al organismo_transito con un ID si es necesario
        type: String,
        required: function() { return this.role === 'organismo_transito'; },
        unique: true,
        sparse: true,
        trim: true
    }
}, {
    timestamps: true // Añade campos createdAt y updatedAt automáticamente
});

// Middleware de Mongoose para hashear la contraseña antes de guardar
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) { // Solo hashear si la contraseña ha sido modificada
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Método para comparar contraseñas
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', UserSchema);

module.exports = User;
