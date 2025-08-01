require('dotenv').config(); // Cargar variables de entorno al inicio de la aplicación

const app = require('./src/app'); // Instancia de la aplicación Express
const connectDB = require('./src/config/database'); // Conexión a la base de datos
const {
  connectEthereum,
  connectFabric,
  getFabricGateway,
  USE_MOCKS,
} = require('./src/config/blockchain'); // Conexiones a Ethereum y Fabric

const PORT = process.env.PORT || 3000;

// Conectar a la base de datos MongoDB
connectDB();

// Función de espera con reintentos para conexiones a servicios externos
const waitForBlockchain = async (fn, name, retries = 10, delay = 3000) => {
  for (let i = 0; i < retries; i++) {
    try {
      await fn();
      console.log(`${name} conectado.`);
      return;
    } catch (err) {
      console.warn(
        `⚠️  Intento ${i + 1}/${retries} fallido al conectar con ${name}. Reintentando en ${delay}ms...`
      );
      await new Promise((res) => setTimeout(res, delay));
    }
  }
  throw new Error(`No se pudo conectar a ${name} después de ${retries} intentos.`);
};

// Inicia el servidor y conecta a las blockchains
const startServer = async () => {
  try {
    // Conexión con reintentos a Ethereum y Fabric
    await waitForBlockchain(connectEthereum, 'Ethereum');
    await waitForBlockchain(connectFabric, 'Fabric');

    // Iniciar servidor Express
    app.listen(PORT, () => {
      console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
    });

    // Manejo de cierre de aplicación (Ctrl+C)
    process.on('SIGINT', async () => {
      const gateway = getFabricGateway();
      if (USE_MOCKS !== true && gateway) {
        console.log('🧹 Desconectando gateway de Fabric...');
        await gateway.disconnect();
      }
      console.log('Servidor backend apagado.');
      process.exit(0);
    });

  } catch (error) {
    console.error('Fallo al iniciar el backend (conexión a blockchain/DB):', error.message);
    process.exit(1);
  }
};

startServer();
