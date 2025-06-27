require('dotenv').config(); // Cargar variables de entorno al inicio de la aplicación

const app = require('./src/app'); // Importa la instancia de la aplicación Express
const connectDB = require('./src/config/database'); // Importa la función de conexión a la DB
const { connectEthereum, connectFabric, getFabricGateway, USE_MOCKS } = require('./src/config/blockchain'); // Importa las funciones de conexión a blockchain

const PORT = process.env.PORT || 3000; // estalbecer el puerto o en su defecto el que este disponible

// Conectar a la base de datos MongoDB
connectDB();

// Inicia el servidor y conecta a las blockchains
const startServer = async () => {
    try {
        // Conectar a Ethereum (usará mock si está configurado)
        await connectEthereum();
        // Conectar a Fabric (usará mock si está configurado)
        await connectFabric();

        // Iniciar el servidor Express
        app.listen(PORT, () => {
            console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
        });

        // Manejar el cierre de la aplicación para desconectar el gateway de Fabric
        process.on('SIGINT', async () => {
            // Solo intenta desconectar si no estamos en modo mock y la gateway existe
            const gateway = getFabricGateway();
            if (USE_MOCKS !== true && gateway) { // Usamos USE_MOCKS exportado de blockchain.js
                console.log('Desconectando gateway de Fabric...');
                gateway.disconnect();
            }
            console.log('Servidor backend apagado.');
            process.exit(0);
        });

    } catch (error) {
        console.error('Fallo al iniciar el backend (conexión a blockchain/DB):', error);
        process.exit(1); // Salir si no se pueden establecer las conexiones 
    }
};

startServer();
