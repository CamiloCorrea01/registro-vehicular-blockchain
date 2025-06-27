const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const organismoTransitoRoutes = require('./routes/organismoTransitoRoutes');
// const { protect } = require('./middleware/authMiddleware');

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Rutas de la API
app.get('/', (req, res) => {
    res.send('Backend de Registro Vehicular funcionando.');
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/organismo-transito', organismoTransitoRoutes);


module.exports = app;