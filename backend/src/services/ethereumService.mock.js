// backend/src/services/ethereumService.mock.js
const { keccak256 } = require('ethers/lib/utils'); // Necesitarás ethers para generar hashes

// Datos de simulación - Puedes hacerlos más complejos si lo necesitas
const MOCK_VEHICLES_DATA = {
    "VIN123": {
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
                hashDocumento: keccak256(Buffer.from("docHash1")),
                fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 365, // Hace 1 año
                propietarioHash: keccak256(Buffer.from("CEDULA12345")), // Primer dueño
                soatVigenteAlEvento: true,
                tecnomecanicaVigenteAlEvento: true,
                impuestosAlDiaAlEvento: true,
                prendasAlDiaAlEvento: false,
                multasPendientesAlEvento: false,
                estadoRegistro: "ACTIVO",
                responsableRegistroHash: keccak256(Buffer.from("ORG_TRANSITO_ID"))
            },
            {
                idEvento: 2,
                tipoEvento: "TRASPASO",
                hashDocumento: keccak256(Buffer.from("docHash2")),
                fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 180, // Hace 6 meses
                propietarioHash: keccak256(Buffer.from("CEDULA67890")), // Nuevo dueño
                soatVigenteAlEvento: true,
                tecnomecanicaVigenteAlEvento: true,
                impuestosAlDiaAlEvento: true,
                prendasAlDiaAlEvento: false,
                multasPendientesAlEvento: false,
                estadoRegistro: "ACTIVO",
                responsableRegistroHash: keccak256(Buffer.from("ORG_TRANSITO_ID"))
            }
        ],
        currentPropietarioHash: keccak256(Buffer.from("CEDULA67890")) // Propietario actual
    },
    "VIN456": {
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
                hashDocumento: keccak256(Buffer.from("docHash3")),
                fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 730, // Hace 2 años
                propietarioHash: keccak256(Buffer.from("CEDULA99999")), // Primer dueño
                soatVigenteAlEvento: true,
                tecnomecanicaVigenteAlEvento: true,
                impuestosAlDiaAlEvento: true,
                prendasAlDiaAlEvento: true,
                multasPendientesAlEvento: false,
                estadoRegistro: "ACTIVO",
                responsableRegistroHash: keccak256(Buffer.from("ORG_TRANSITO_ID"))
            }
        ],
        currentPropietarioHash: keccak256(Buffer.from("CEDULA99999"))
    }
};

const registrarEventoVehicular = async (
    _vin, _placa, _hashDocumento, _fechaEvento, _propietarioHash,
    _soatVigente, _tecnomecanicaVigente, _impuestosAlDia, _prendasAlDia, _multasPendientes,
    _estadoRegistro, _responsableRegistroHash, _tipoEvento,
    _marca, _modelo, _linea, _color
) => {
    console.log(`[MOCK ETHEREUM] Simulación de registro de evento: ${_tipoEvento} para VIN: ${_vin}`);
    // Simula el almacenamiento del evento
    if (!MOCK_VEHICLES_DATA[_vin]) {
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
    const vehicle = MOCK_VEHICLES_DATA[_identificador];
    if (!vehicle) {
        // Simula el error si el vehículo no existe
        throw new Error("Vehículo no encontrado en el mock de Ethereum.");
    }
    // Deep copy para evitar mutaciones externas
    return JSON.parse(JSON.stringify(vehicle));
};

const obtenerPropietarioActual = async (_identificador) => {
    console.log(`[MOCK ETHEREUM] Simulación de obtención de propietario actual para: ${_identificador}`);
    const vehicle = MOCK_VEHICLES_DATA[_identificador];
    if (!vehicle) {
        throw new Error("Vehículo no encontrado en el mock de Ethereum.");
    }
    return vehicle.currentPropietarioHash;
};

// Funciones dummy para simular el objeto contrato
const dummyContract = {
    registrarEventoVehicular: registrarEventoVehicular,
    obtenerInfoVehiculoYHistorial: obtenerInfoVehiculoYHistorial,
    obtenerPropietarioActual: obtenerPropietarioActual
    // Si tu contrato tiene más funciones, agrégalas aquí
};

module.exports = dummyContract; // Exporta el objeto dummy