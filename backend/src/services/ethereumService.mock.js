const { keccak256 } = require('ethers/lib/utils');

// Función auxiliar para generar el mismo hash que en utils/hashUtils
const generateMockHash = (data) => keccak256(Buffer.from(data));


const MOCK_VEHICLES_DATA = {
    "VIN123": { // Este VIN está asociado a "usuario1" (cedula: "123456789")
        vin: "VIN123",
        placa: "ABC-123",
        marca: "Toyota",
        modelo: "Corolla",
        linea: "Sedan",
        color: "Blanco",
        historial: [
            {
                idEvento: 1,
                tipoEvento: "INSCRIPCION_INICIAL",
                hashDocumento: generateMockHash("docHash1_initial"),
                fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 365 * 2, // Hace 2 años
                propietarioHash: generateMockHash("CEDULA_ANTERIOR_1"), // Propietario original (no registrado en tu BD actual)
                soatVigenteAlEvento: true,
                tecnomecanicaVigenteAlEvento: true,
                impuestosAlDiaAlEvento: true,
                prendasAlDiaAlEvento: false,
                multasPendientesAlEvento: false,
                estadoRegistro: "ACTIVO",
                responsableRegistroHash: generateMockHash("ORGTRANSITO001") // Hash del responsableId del Organismo
            },
            {
                idEvento: 2,
                tipoEvento: "TRASPASO",
                hashDocumento: generateMockHash("docHash2_transfer"),
                fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 365, // Hace 1 año
                propietarioHash: generateMockHash("123456789"), // Nuevo dueño: cedula de "usuario1"
                soatVigenteAlEvento: true,
                tecnomecanicaVigenteAlEvento: true,
                impuestosAlDiaAlEvento: true,
                prendasAlDiaAlEvento: false,
                multasPendientesAlEvento: false,
                estadoRegistro: "ACTIVO",
                responsableRegistroHash: generateMockHash("ORGTRANSITO001") // Hash del responsableId del Organismo
            }
        ],
        currentPropietarioHash: generateMockHash("123456789") // Propietario actual para VIN123: cedula de "usuario1"
    },
    "VIN456": { // Este VIN está asociado a "nuevo_usuario" (cedula: "987654321")
        vin: "VIN456",
        placa: "XYZ-789",
        marca: "Honda",
        modelo: "CRV",
        linea: "SUV",
        color: "Gris",
        historial: [
            {
                idEvento: 1,
                tipoEvento: "INSCRIPCION_INICIAL",
                hashDocumento: generateMockHash("docHash3_initial"),
                fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 730, // Hace 2 años
                propietarioHash: generateMockHash("987654321"), // Propietario: cedula de "nuevo_usuario"
                soatVigenteAlEvento: true,
                tecnomecanicaVigenteAlEvento: true,
                impuestosAlDiaAlEvento: true,
                prendasAlDiaAlEvento: true,
                multasPendientesAlEvento: false,
                estadoRegistro: "ACTIVO",
                responsableRegistroHash: generateMockHash("ORGTRANSITO001") // Hash del responsableId del Organismo
            }
        ],
        currentPropietarioHash: generateMockHash("987654321") // Propietario actual para VIN456: cedula de "nuevo_usuario"
    }
};

const registrarEventoVehicular = async (
    _vin, _placa, _hashDocumento, _fechaEvento, _propietarioHash,
    _soatVigente, _tecnomecanicaVigente, _impuestosAlDia, _prendasAlDia, _multasPendientes,
    _estadoRegistro, _responsableRegistroHash, _tipoEvento,
    _marca, _modelo, _linea, _color
) => {
    console.log(`[MOCK ETHEREUM] Simulación de registro de evento: ${_tipoEvento} para VIN: ${_vin}`);

    // Asegurarse de que el vehículo exista para eventos que no sean INSCRIPCION_INICIAL
    if (_tipoEvento !== "INSCRIPCION_INICIAL" && !MOCK_VEHICLES_DATA[_vin]) {
        throw new Error(`[MOCK] No se puede registrar ${_tipoEvento} para VIN ${_vin}: el vehículo no existe en los mocks.`);
    }

    // Si es INSCRIPCION_INICIAL, crear el vehículo si no existe
    if (_tipoEvento === "INSCRIPCION_INICIAL" && MOCK_VEHICLES_DATA[_vin]) {
        throw new Error(`[MOCK] El VIN ${_vin} ya existe para INSCRIPCION_INICIAL.`);
    }

    if (_tipoEvento === "INSCRIPCION_INICIAL" && !MOCK_VEHICLES_DATA[_vin]) {
        MOCK_VEHICLES_DATA[_vin] = {
            vin: _vin,
            placa: _placa,
            marca: _marca,
            modelo: _modelo,
            linea: _linea,
            color: _color,
            historial: [],
            currentPropietarioHash: ""
        };
    } else if (_tipoEvento !== "INSCRIPCION_INICIAL") {
        // Para traspasos y otros, actualizamos la placa si cambió
        MOCK_VEHICLES_DATA[_vin].placa = _placa;
    }


    const newEvent = {
        idEvento: MOCK_VEHICLES_DATA[_vin].historial.length + 1,
        tipoEvento: _tipoEvento,
        hashDocumento: _hashDocumento,
        fechaEvento: _fechaEvento,
        propietarioHash: _propietarioHash,
        soatVigenteAlEvento: _soatVigente,
        tecnomecanicaVigenteAlEvento: _tecnomecanicaVigente,
        impuestosAlDiaAlEvento: _impuestosAlDia,
        prendasAlDiaAlEvento: _prendasAlDia,
        multasPendientesAlEvento: _multasPendientes,
        estadoRegistro: _estadoRegistro,
        responsableRegistroHash: _responsableRegistroHash
    };
    MOCK_VEHICLES_DATA[_vin].historial.push(newEvent);
    MOCK_VEHICLES_DATA[_vin].currentPropietarioHash = _propietarioHash; // Actualiza el propietario actual

    // Simula un hash de transacción
    const mockTxHash = `0xmock_ethereum_tx_${Date.now()}`;
    return mockTxHash;
};

const obtenerInfoVehiculoYHistorial = async (_identificador) => {
    console.log(`[MOCK ETHEREUM] Simulación de obtención de info para: ${_identificador}`);
    let vehicle = MOCK_VEHICLES_DATA[_identificador];
    if (!vehicle) {
        // Intenta buscar por placa si no se encuentra por VIN
        for (const vinKey in MOCK_VEHICLES_DATA) {
            if (MOCK_VEHICLES_DATA.hasOwnProperty(vinKey) && MOCK_VEHICLES_DATA[vinKey].placa === _identificador) {
                vehicle = MOCK_VEHICLES_DATA[vinKey];
                break;
            }
        }
    }

    if (!vehicle) {
        throw new Error("Vehículo no encontrado en el mock de Ethereum.");
    }
    // Deep copy para evitar mutaciones externas
    return JSON.parse(JSON.stringify(vehicle));
};

const obtenerPropietarioActual = async (_identificador) => {
    console.log(`[MOCK ETHEREUM] Simulación de obtención de propietario actual para: ${_identificador}`);
    let vehicle = MOCK_VEHICLES_DATA[_identificador];
    if (!vehicle) {
        // Intenta buscar por placa si no se encuentra por VIN
        for (const vinKey in MOCK_VEHICLES_DATA) {
            if (MOCK_VEHICLES_DATA.hasOwnProperty(vinKey) && MOCK_VEHICLES_DATA[vinKey].placa === _identificador) {
                vehicle = MOCK_VEHICLES_DATA[vinKey];
                break;
            }
        }
    }

    if (!vehicle) {
        throw new Error("Vehículo no encontrado en el mock de Ethereum.");
    }
    return vehicle.currentPropietarioHash;
};

const getMockVehiclesData = () => MOCK_VEHICLES_DATA;

module.exports = {
    registrarEventoVehicular,
    obtenerInfoVehiculoYHistorial,
    obtenerPropietarioActual,
    getMockVehiclesData
};