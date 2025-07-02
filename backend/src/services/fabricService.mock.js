// src/services/fabricService.mock.js

/**
 * Datos iniciales para el ledger mockeado de Fabric.
 * Define el estado por defecto del ledger privado.
 * @type {Object.<string, Object>}
 */
const FABRIC_MOCK_LEDGER_DATA_INITIAL = {
  "VIN123": { vin: "VIN123", propietarioCedula: "123456789", documentosPrivados: {} },
  "VIN456": { vin: "VIN456", propietarioCedula: "987654321", documentosPrivados: {} },
  "VINPENDING": { vin: "VINPENDING", propietarioCedula: "123456789", documentosPrivados: {} } // Added for consistency
};

/**
 * Estado interno mutable para los datos del ledger mockeado de Fabric.
 * Se inicializa vacío y se rellena con `FABRIC_MOCK_LEDGER_DATA_INITIAL` al cargar y resetear.
 * @type {Object.<string, Object>}
 */
let FABRIC_MOCK_LEDGER_DATA_STATE = {}; // Internal state

/**
 * Resetea el estado del ledger mockeado de Fabric a su configuración inicial.
 * Realiza una copia profunda para asegurar un estado limpio para cada prueba.
 */
const resetFabricMockData = () => {
    FABRIC_MOCK_LEDGER_DATA_STATE = JSON.parse(JSON.stringify(FABRIC_MOCK_LEDGER_DATA_INITIAL));
    console.log('[MOCK FABRIC] Datos del ledger mockeados reseteados.');
};

// Inicializar los datos del mock cuando el módulo es cargado
resetFabricMockData();

/**
 * Objeto mock que simula el contrato de Fabric.
 * Contiene métodos para simular `submitTransaction` y `evaluateTransaction`.
 */
const mockContract = {
    /**
     * Simula el envío de una transacción al chaincode de Fabric.
     * @param {string} functionName - Nombre de la función del chaincode a llamar.
     * @param {...any} args - Argumentos para la función del chaincode.
     * @returns {Promise<Buffer>} Un Buffer simulando el resultado de la transacción.
     * @throws {Error} Si hay un error en la simulación (ej. VIN ya existe o no encontrado).
     */
    submitTransaction: async (functionName, ...args) => {
        console.log(`[MOCK FABRIC] Simulating submitTransaction: ${functionName} with args: ${args.join(', ')}`);
        // Simulate different chaincode functions
        if (functionName === 'RegistrarPropietarioPrivado') {
            const [vin, cedulaPropietario] = args;
            if (FABRIC_MOCK_LEDGER_DATA_STATE[vin]) {
                throw new Error(`[MOCK] VIN ${vin} already exists in Fabric for initial registration.`);
            }
            FABRIC_MOCK_LEDGER_DATA_STATE[vin] = { vin, propietarioCedula: cedulaPropietario, documentosPrivados: {} };
            console.log(`[MOCK FABRIC] Propietario para VIN ${vin} registrado como ${cedulaPropietario}.`);
            return Buffer.from(`Mock Fabric Tx ID for RegistrarPropietarioPrivado: ${Date.now()}`);
        } else if (functionName === 'ActualizarPropietario') {
            const [vin, nuevaCedula] = args;
            if (!FABRIC_MOCK_LEDGER_DATA_STATE[vin]) {
                throw new Error(`[MOCK] VIN ${vin} not found in Fabric for update.`);
            }
            FABRIC_MOCK_LEDGER_DATA_STATE[vin].propietarioCedula = nuevaCedula;
            console.log(`[MOCK FABRIC] Propietario para VIN ${vin} actualizado a ${nuevaCedula}.`);
            return Buffer.from(`Mock Fabric Tx ID for ActualizarPropietario: ${Date.now()}`);
        } else if (functionName === 'LeerPropietarioPrivado') {
            const [vin] = args;
            const data = FABRIC_MOCK_LEDGER_DATA_STATE[vin];
            if (!data) {
                return Buffer.from(''); // Simulate not found
            }
            return Buffer.from(JSON.stringify(data));
        }
        return Buffer.from(`Mock Fabric Tx ID: ${Date.now()}`);
    },
    /**
     * Simula la evaluación de una transacción (consulta) en el chaincode de Fabric.
     * @param {string} functionName - Nombre de la función del chaincode a consultar.
     * @param {...any} args - Argumentos para la función del chaincode.
     * @returns {Promise<Buffer>} Un Buffer simulando el resultado de la consulta.
     */
    evaluateTransaction: async (functionName, ...args) => {
        console.log(`[MOCK FABRIC] Simulating evaluateTransaction: ${functionName} with args: ${args.join(', ')}`);
        if (functionName === 'LeerPropietarioPrivado') {
            const [vin] = args;
            const data = FABRIC_MOCK_LEDGER_DATA_STATE[vin];
            if (!data) {
                return Buffer.from(''); // Simulate not found
            }
            return Buffer.from(JSON.stringify(data));
        }
        return Buffer.from(`Mock Fabric Query Result: ${Date.now()}`);
    }
};

/**
 * Objeto mock que simula una red de Fabric.
 * Contiene el método `getContract`.
 */
const mockNetwork = {
    /**
     * Simula la obtención de un contrato de Fabric.
     * @param {string} chaincodeName - Nombre del chaincode.
     * @returns {Object} El objeto `mockContract`.
     */
    getContract: (chaincodeName) => {
        console.log(`[MOCK FABRIC] Simulating getContract for chaincode: ${chaincodeName}`);
        return mockContract;
    }
};

/**
 * Objeto mock que simula un gateway de Fabric.
 * Contiene métodos para simular `connect`, `getNetwork` y `disconnect`.
 */
const mockGateway = {
    /**
     * Simula la conexión al gateway de Fabric.
     * @returns {Promise<Object>} El objeto `mockGateway`.
     */
    connect: async () => {
        console.log('[MOCK FABRIC] Simulating connectToFabric returning mock gateway instance...');
        return mockGateway;
    },
    /**
     * Simula la obtención de una red de Fabric.
     * @param {string} channelName - Nombre del canal.
     * @returns {Object} El objeto `mockNetwork`.
     */
    getNetwork: (channelName) => {
        console.log(`[MOCK FABRIC] Simulating getNetwork for channel: ${channelName}`);
        return mockNetwork;
    },
    /**
     * Simula la desconexión del gateway de Fabric.
     */
    disconnect: () => {
        console.log('[MOCK FABRIC] Simulating gateway disconnect...');
    }
};

/* -------------------------------------------------------------------------- */
/* Funciones de servicio mockeadas (API pública del servicio Fabric)         */
/* -------------------------------------------------------------------------- */

/**
 * Simula la conexión a Fabric.
 * @returns {Promise<Object>} El objeto mock del gateway.
 */
const connectToFabric = async () => {
    return mockGateway;
};

/**
 * Simula el registro de un propietario privado en Fabric.
 * @param {string} vin - VIN del vehículo.
 * @param {string} cedulaPropietario - Cédula del propietario.
 * @returns {Promise<string>} El resultado de la transacción simulada.
 */
const registrarPropietarioPrivado = async (vin, cedulaPropietario) => {
    console.log(`[MOCK FABRIC SERVICE] Registrando propietario privado para VIN ${vin} con cédula ${cedulaPropietario}.`);
    const gateway = await connectToFabric();
    try {
        const network = gateway.getNetwork('mychannel'); // Assuming 'mychannel'
        const contract = network.getContract('vehiclenet'); // Assuming 'vehiclenet' chaincode
        const result = await contract.submitTransaction('RegistrarPropietarioPrivado', vin, cedulaPropietario);
        console.log(`[MOCK FABRIC SERVICE] Transacción 'RegistrarPropietarioPrivado' exitosa para VIN ${vin} y cédula ${cedulaPropietario}.`);
        return result.toString();
    } finally {
        gateway.disconnect();
    }
};

/**
 * Simula la actualización de un propietario privado en Fabric.
 * @param {string} vin - VIN del vehículo.
 * @param {string} nuevaCedula - Nueva cédula del propietario.
 * @returns {Promise<string>} El resultado de la transacción simulada.
 */
const actualizarPropietarioPrivado = async (vin, nuevaCedula) => {
    console.log(`[MOCK FABRIC SERVICE] Actualizando propietario privado para VIN ${vin} con nueva cédula ${nuevaCedula}.`);
    const gateway = await connectToFabric();
    try {
        const network = gateway.getNetwork('mychannel'); // Assuming 'mychannel'
        const contract = network.getContract('vehiclenet'); // Assuming 'vehiclenet' chaincode
        const result = await contract.submitTransaction('ActualizarPropietario', vin, nuevaCedula);
        console.log(`[MOCK FABRIC SERVICE] Transacción 'ActualizarPropietario' exitosa para VIN ${vin} y nueva cédula ${nuevaCedula}.`);
        return result.toString();
    } finally {
        gateway.disconnect();
    }
};

/**
 * Simula la lectura del propietario privado de un vehículo en Fabric.
 * @param {string} vin - VIN del vehículo.
 * @returns {Promise<Object|null>} El objeto de datos del propietario o null si no se encuentra.
 */
const leerPropietarioPrivado = async (vin) => {
    console.log(`[MOCK FABRIC SERVICE] Leyendo propietario privado para VIN ${vin}.`);
    const gateway = await connectToFabric();
    try {
        const network = gateway.getNetwork('mychannel');
        const contract = network.getContract('vehiclenet');
        const result = await contract.evaluateTransaction('LeerPropietarioPrivado', vin);
        const parsedResult = result.length > 0 ? JSON.parse(result.toString()) : null;
        console.log(`[MOCK FABRIC SERVICE] Lectura de propietario privado para VIN ${vin}:`, parsedResult);
        return parsedResult;
    } finally {
        gateway.disconnect();
    }
};

/**
 * Exporta las funciones de servicio mockeadas y el método para resetear el estado.
 */
module.exports = {
    connectToFabric,
    registrarPropietarioPrivado,
    actualizarPropietarioPrivado,
    leerPropietarioPrivado,
    resetFabricMockData // Export the reset function
};
