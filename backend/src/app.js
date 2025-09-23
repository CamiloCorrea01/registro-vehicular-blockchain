const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const organismoTransitoRoutes = require('./routes/organismoTransitoRoutes');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const fs = require('fs');
const path = require('path');

const app = express();

// === Middlewares ===
app.use(express.json());

// CORS dinámico: permite origen local, desde contenedor o desde variable de entorno
// === CORS dinámico ===
const allowedOrigins = [
  'http://localhost:5173',
  'http://frontend:5173',
  /\.github\.dev$/,    // cualquier Codespaces
  /\.cloudshell\.dev$/ // cualquier Cloud Shell
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    if (
      allowedOrigins.some((o) =>
        typeof o === 'string' ? o === origin : o.test(origin)
      )
    ) {
      callback(null, true);
    } else {
      callback(new Error(`No permitido por CORS: ${origin}`));
    }
  },
  credentials: true,
}));
app.options('*', cors());

// === Documentación Swagger ===
const swaggerPath = path.join(__dirname, '../swagger-spec.yaml');

if (fs.existsSync(swaggerPath)) {
  const swaggerDocument = YAML.load(swaggerPath);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} else {
  console.warn('No se encontró el archivo swagger-spec.yaml');
}

// === Rutas ===
app.get('/', (req, res) => {
  res.send('Backend de Registro Vehicular funcionando.');
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/organismo-transito', organismoTransitoRoutes);

module.exports = app;
