const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const organismoTransitoRoutes = require('./routes/organismoTransitoRoutes');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
// const { protect } = require('./middleware/authMiddleware');

// Temporal: console.log para verificar el JWT_SECRET
console.log('App.js está viendo JWT_SECRET como:', process.env.JWT_SECRET);


const app = express();

// Middlewares
app.use(express.json());
app.use(cors());


// Cargar la especificación OpenAPI
const swaggerDocument = YAML.load('./swagger-spec.yaml'); // Asegúrate que la ruta sea correcta

// Servir la documentación Swagger UI en una ruta específica
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Rutas de la API
app.get('/', (req, res) => {
    res.send('Backend de Registro Vehicular funcionando.');
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/organismo-transito', organismoTransitoRoutes);


module.exports = app;