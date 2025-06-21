// backend/src/app.js
require('dotenv').config(); // Cargar variables de entorno al inicio
const express = require('express');
const { connectEthereum, connectFabric, getFabricGateway } = require('./config/blockchain'); // Importa las funciones de conexión

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json()); // Para parsear cuerpos de solicitud JSON

// Define tus rutas aquí (por ahora, solo una ruta de prueba)
app.get('/', (req, res) => {
    res.send('Backend de Registro Vehicular funcionando.');
});

// Inicia el servidor y conecta a las blockchains
const startServer = async () => {
    try {
        // Conectar a Ethereum
        await connectEthereum();
        // Conectar a Fabric
        await connectFabric();

        // Iniciar el servidor Express
        app.listen(PORT, () => {
            console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
        });

        // Manejar el cierre de la aplicación para desconectar el gateway de Fabric
        process.on('SIGINT', async () => {
            const gateway = getFabricGateway();
            if (gateway) {
                console.log('Desconectando gateway de Fabric...');
                gateway.disconnect();
            }
            console.log('Servidor backend apagado.');
            process.exit(0);
        });

    } catch (error) {
        console.error('🚫 Fallo al iniciar el backend:', error);
        process.exit(1); // Salir si no se pueden establecer las conexiones cruciales
    }
};

startServer();

module.exports = app; // Exportar la app para pruebas o modularidad