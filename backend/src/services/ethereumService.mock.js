const { keccak256 } = require('ethers/lib/utils');

/* -------------------------------------------------------------------------- */
/* Utilidades básicas                                                         */
/* -------------------------------------------------------------------------- */
/**
 * Genera un hash Keccak-256 a partir de los datos proporcionados.
 * @param {string} data - Los datos a hashear.
 * @returns {string} El hash Keccak-256.
 */
const generateMockHash = (data) => keccak256(Buffer.from(data));

/* -------------------------------------------------------------------------- */
/* Estado in-memory que los tests pueden resetear                             */
/* Declarado con 'let' para que pueda ser reasignado por la función reset    */
/* -------------------------------------------------------------------------- */
/**
 * Estado interno mutable para los datos de vehículos mockeados.
 * Se inicializa vacío y se rellena con `initialMockVehiclesData` al cargar y resetear.
 * @type {Object.<string, Object>}
 */
let MOCK_VEHICLES_DATA_STATE = {};

/**
 * Datos iniciales de vehículos mockeados para el estado.
 * Esta constante define la estructura y los datos por defecto.
 * @type {Object.<string, Object>}
 */
const initialMockVehiclesData = {
  /** VIN123 perteneciente al usuario1 (cedula 123456789) */
  "VIN123": {
    vin: 'VIN123',
    placa: 'ABC-123',
    marca: 'Toyota',
    modelo: 'Corolla',
    linea: 'Sedan',
    color: 'Blanco',
    historial: [
      {
        idEvento: 1,
        tipoEvento: 'INSCRIPCION_INICIAL',
        hashDocumento: generateMockHash('docHash1_initial'),
        fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 365 * 2,
        propietarioHash: generateMockHash('CEDULA_ANTERIOR_1'),
        soatVigenteAlEvento: true,
        tecnomecanicaVigenteAlEvento: true,
        impuestosAlDiaAlEvento: true,
        prendasAlDiaAlEvento: false,
        multasPendientesAlEvento: false,
        estadoRegistro: 'ACTIVO',
        responsableRegistroHash: generateMockHash('ORGTRANSITO001'),
      },
      {
        idEvento: 2,
        tipoEvento: 'TRASPASO',
        hashDocumento: generateMockHash('docHash2_transfer'),
        fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 365,
        propietarioHash: generateMockHash('123456789'),
        soatVigenteAlEvento: true,
        tecnomecanicaVigenteAlEvento: true,
        impuestosAlDiaAlEvento: true,
        prendasAlDiaAlEvento: false,
        multasPendientesAlEvento: false,
        estadoRegistro: 'ACTIVO',
        responsableRegistroHash: generateMockHash('ORGTRANSITO001'),
      },
    ],
    currentPropietarioHash: generateMockHash('123456789'),
  },

  /** VIN456 perteneciente al nuevo_usuario (cedula 987654321) */
  "VIN456": {
    vin: 'VIN456',
    placa: 'XYZ-789',
    marca: 'Honda',
    modelo: 'CRV',
    linea: 'SUV',
    color: 'Gris',
    historial: [
      {
        idEvento: 1,
        tipoEvento: 'INSCRIPCION_INICIAL',
        hashDocumento: generateMockHash('docHash3_initial'),
        fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 730,
        propietarioHash: generateMockHash('987654321'),
        soatVigenteAlEvento: true,
        tecnomecanicaVigenteAlEvento: true,
        impuestosAlDiaAlEvento: true,
        prendasAlDiaAlEvento: true,
        multasPendientesAlEvento: false,
        estadoRegistro: 'ACTIVO',
        responsableRegistroHash: generateMockHash('ORGTRANSITO001'),
      },
    ],
    currentPropietarioHash: generateMockHash('987654321'),
  },
  /** VINPENDING añadido para la prueba de solicitudes pendientes */
  "VINPENDING": {
    vin: "VINPENDING", placa: "PEND-ING", marca: "Nissan", modelo: "Versa", linea: "Sedan", color: "Azul",
    historial: [{
        idEvento: 1, tipoEvento: "INSCRIPCION_INICIAL", hashDocumento: generateMockHash("docHashPending_initial"),
        fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 100, propietarioHash: generateMockHash("123456789"),
        soatVigenteAlEvento: true, tecnomecanicaVigenteAlEvento: true, impuestosAlDiaAlEvento: true,
        prendasAlDiaAlEvento: false, multasPendientesAlEvento: false, estadoRegistro: "ACTIVO",
        responsableRegistroHash: generateMockHash("ORGTRANSITO001")
    }],
    currentPropietarioHash: generateMockHash("123456789") // Propietario inicial: usuario1
  },
  /** VIN789 también pertenece al propietario 987654321 (no duplicado) */
  "VIN789": {
    vin: 'VIN789',
    placa: 'DEF-456',
    marca: 'Mazda',
    modelo: '3',
    linea: 'Sport',
    color: 'Rojo',
    historial: [
      {
        idEvento: 1,
        tipoEvento: 'INSCRIPCION_INICIAL',
        hashDocumento: generateMockHash('docHash4_initial'), // Original docHash4_initial
        fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 400,
        propietarioHash: generateMockHash('987654321'),
        soatVigenteAlEvento: true,
        tecnomecanicaVigenteAlEvento: false,
        impuestosAlDiaAlEvento: true,
        prendasAlDiaAlEvento: false,
        multasPendientesAlEvento: false,
        estadoRegistro: 'ACTIVO',
        responsableRegistroHash: generateMockHash('ORGTRANSITO001'),
      },
    ],
    currentPropietarioHash: generateMockHash('987654321'),
  },
  /** VIN952 es el vehículo que se agregó y que estaba sobrescribiendo a VIN789 */
  "VIN952": { // <-- Clave corregida aquí
    vin: 'VIN952',
    placa: 'GCG-C92',
    marca: 'PEUGEUT',
    modelo: '1024',
    linea: 'Sport',
    color: 'Azul Cielo',
    historial: [
      {
        idEvento: 1,
        tipoEvento: 'INSCRIPCION_INICIAL',
        hashDocumento: generateMockHash('docHash_VIN952_initial'), // <-- Hash único para VIN952
        fechaEvento: Math.floor(Date.now() / 1000) - 86400 * 400,
        propietarioHash: generateMockHash('987654321'), // Mantengo este propietario, cámbialo si quieres otro.
        soatVigenteAlEvento: true,
        tecnomecanicaVigenteAlEvento: false,
        impuestosAlDiaAlEvento: true,
        prendasAlDiaAlEvento: false,
        multasPendientesAlEvento: false,
        estadoRegistro: 'ACTIVO',
        responsableRegistroHash: generateMockHash('ORGTRANSITO001'),
      },
    ],
    currentPropietarioHash: generateMockHash('987654321'),
  },
};

/**
 * Resetea el estado de los datos de vehículos mockeados a su configuración inicial.
 * Realiza una copia profunda para evitar referencias cruzadas entre pruebas.
 */
const resetMockData = () => {
    MOCK_VEHICLES_DATA_STATE = JSON.parse(JSON.stringify(initialMockVehiclesData));
    console.log('[MOCK ETHEREUM] Datos de vehículos mockeados reseteados.');
};

// Inicializar los datos del mock cuando el módulo es cargado
resetMockData();

/* -------------------------------------------------------------------------- */
/* Funciones simuladas (simulan las interacciones con el contrato Ethereum) */
/* -------------------------------------------------------------------------- */
/**
 * Simula el registro de un evento vehicular en la blockchain de Ethereum.
 * @param {string} _vin - Número de identificación del vehículo.
 * @param {string} _placa - Placa del vehículo.
 * @param {string} _hashDocumento - Hash del documento asociado al evento.
 * @param {number} _fechaEvento - Marca de tiempo del evento.
 * @param {string} _propietarioHash - Hash de la cédula del propietario.
 * @param {boolean} _soatVigente - Estado de vigencia del SOAT.
 * @param {boolean} _tecnomecanicaVigente - Estado de vigencia de la tecnomecánica.
 * @param {boolean} _impuestosAlDia - Estado de los impuestos.
 * @param {boolean} _prendasAlDia - Estado de las prendas.
 * @param {boolean} _multasPendientes - Estado de las multas.
 * @param {string} _estadoRegistro - Estado del registro (e.g., "ACTIVO", "INACTIVO").
 * @param {string} _responsableRegistroHash - Hash del ID del organismo responsable.
 * @param {string} _tipoEvento - Tipo de evento (e.g., "INSCRIPCION_INICIAL", "TRASPASO").
 * @param {string} [_marca] - Marca del vehículo (solo para INSCRIPCION_INICIAL).
 * @param {string} [_modelo] - Modelo del vehículo (solo para INSCRIPCION_INICIAL).
 * @param {string} [_linea] - Línea del vehículo (solo para INSCRIPCION_INICIAL).
 * @param {string} [_color] - Color del vehículo (solo para INSCRIPCION_INICIAL).
 * @returns {Promise<string>} Un hash de transacción simulado.
 * @throws {Error} Si el VIN ya existe para inscripción inicial o no existe para otros eventos.
 */
const registrarEventoVehicular = async (
  _vin,
  _placa,
  _hashDocumento,
  _fechaEvento,
  _propietarioHash,
  _soatVigente,
  _tecnomecanicaVigente,
  _impuestosAlDia,
  _prendasAlDia,
  _multasPendientes,
  _estadoRegistro,
  _responsableRegistroHash,
  _tipoEvento,
  _marca,
  _modelo,
  _linea,
  _color,
) => {
  console.log(
    `[MOCK ETHEREUM] registrarEventoVehicular: ${_tipoEvento} para ${_vin}`,
  );

  // Validaciones de existencia
  if (_tipoEvento !== 'INSCRIPCION_INICIAL' && !MOCK_VEHICLES_DATA_STATE[_vin]) {
    throw new Error(
      `[MOCK] No se puede registrar ${_tipoEvento}: el VIN ${_vin} no existe.`,
    );
  }
  if (_tipoEvento === 'INSCRIPCION_INICIAL' && MOCK_VEHICLES_DATA_STATE[_vin]) {
    throw new Error(`[MOCK] El VIN ${_vin} ya existe para INSCRIPCION_INICIAL.`);
  }

  // Crear o actualizar entrada
  if (_tipoEvento === 'INSCRIPCION_INICIAL') {
    MOCK_VEHICLES_DATA_STATE[_vin] = {
      vin: _vin,
      placa: _placa,
      marca: _marca,
      modelo: _modelo,
      linea: _linea,
      color: _color,
      historial: [],
      currentPropietarioHash: '',
    };
  } else {
    // Para TRASPASO actualiza la placa si cambió
    MOCK_VEHICLES_DATA_STATE[_vin].placa = _placa;
  }

  // Registrar evento
  const newEvent = {
    idEvento: MOCK_VEHICLES_DATA_STATE[_vin].historial.length + 1,
    tipoEvento: _tipoEvento,
    hashDocumento: _hashDocumento,
    fechaEvento: _fechaEvento,
    propietarioHash: _propietarioHash,
    soatVigenteAlEvento: _soatVigente,
    tecnomecanicaVigenteAlEvento: _tecnomecanicaVigente,
    impuestosAlDiaAlEvento: _impuestosAlDia,
    prendasAlDiaAlEvento: _prendasAlDia,
    multasPendientesAlEvento: _multasPendientes,
    estadoRegistro: 'ACTIVO',
    responsableRegistroHash: _responsableRegistroHash,
  };

  MOCK_VEHICLES_DATA_STATE[_vin].historial.push(newEvent);
  MOCK_VEHICLES_DATA_STATE[_vin].currentPropietarioHash = _propietarioHash;

  return `0xmock_ethereum_tx_${Date.now()}`;
};

/**
 * Simula la obtención de información y el historial de un vehículo.
 * @param {string} _identificador - VIN o placa del vehículo.
 * @returns {Promise<Object|null>} La información del vehículo o null si no se encuentra.
 */
const obtenerInfoVehiculoYHistorial = async (_identificador) => {
  console.log(
    `[MOCK ETHEREUM] obtenerInfoVehiculoYHistorial: ${_identificador}`,
  );
  console.log('[MOCK ETHEREUM] Estado actual de MOCK_VEHICLES_DATA_STATE:', JSON.stringify(MOCK_VEHICLES_DATA_STATE, null, 2));


  let vehicle = MOCK_VEHICLES_DATA_STATE[_identificador];
  if (!vehicle) {
    // Buscar por placa
    vehicle = Object.values(MOCK_VEHICLES_DATA_STATE).find(
      (v) => v.placa === _identificador,
    );
  }

  // Devuelve null si no existe → el controlador responderá 404
  if (!vehicle) return null;

  return JSON.parse(JSON.stringify(vehicle)); // copia profunda
};

/**
 * Simula la obtención del hash del propietario actual de un vehículo.
 * @param {string} _identificador - VIN o placa del vehículo.
 * @returns {Promise<string>} El hash del propietario actual.
 * @throws {Error} Si el vehículo no se encuentra en el mock.
 */
const obtenerPropietarioActual = async (_identificador) => {
  console.log(`[MOCK ETHEREUM] obtenerPropietarioActual: ${_identificador}`);
  console.log('[MOCK ETHEREUM] Estado actual de MOCK_VEHICLES_DATA_STATE:', JSON.stringify(MOCK_VEHICLES_DATA_STATE, null, 2));


  let vehicle = MOCK_VEHICLES_DATA_STATE[_identificador];
  if (!vehicle) {
    vehicle = Object.values(MOCK_VEHICLES_DATA_STATE).find(
      (v) => v.placa === _identificador,
    );
  }
  if (!vehicle) throw new Error('Vehículo no encontrado en el mock.');

  return vehicle.currentPropietarioHash;
};

/**
 * Obtiene una copia del estado actual de los datos de vehículos mockeados.
 * @returns {Object.<string, Object>} Una copia de los datos de vehículos.
 */
const getMockVehiclesData = () => JSON.parse(JSON.stringify(MOCK_VEHICLES_DATA_STATE));

/* -------------------------------------------------------------------------- */
/**
 * Exporta las funciones y el método para resetear el estado del mock.
 */
module.exports = {
  registrarEventoVehicular,
  obtenerInfoVehiculoYHistorial,
  obtenerPropietarioActual,
  getMockVehiclesData,
  resetMockData, // Export the reset function
};