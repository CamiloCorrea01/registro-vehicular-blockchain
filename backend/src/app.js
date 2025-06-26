const express = require('express');
const authRoutes = require('./routes/authRoutes'); // Importa las rutas de autenticación

const app = express();

// Middlewares
app.use(express.json()); // Para parsear cuerpos de solicitud JSON

// Rutas de la API
app.get('/', (req, res) => {
    res.send('Backend de Registro Vehicular funcionando.');
});

app.use('/api/auth', authRoutes); // Usa las rutas de autenticación

// Aquí irán otras rutas protegidas que usarán el middleware
// Por ejemplo:
// const vehicleRoutes = require('./routes/vehicleRoutes');
// const { protect } = require('./middleware/authMiddleware');
// app.use('/api/vehicles', protect, vehicleRoutes);


// Exporta la instancia de la app para que server.js pueda importarla y arrancarla
module.exports = app;
