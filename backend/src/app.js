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
const allowedOrigins = [
  'http://localhost:5173',
  'http://frontend:5173',
  'https://5173-cs-926331309398-default.cs-us-east1-vpcf.cloudshell.dev',
  'https://4000-cs-926331309398-default.cs-us-east1-vpcf.cloudshell.dev',
  process.env.FRONTEND_URL,
].filter(Boolean); // Elimina valores undefined/null

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`No permitido por CORS: ${origin}`));
    }
  },
  credentials: true,
}));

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
