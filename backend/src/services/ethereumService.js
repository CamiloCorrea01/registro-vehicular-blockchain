// src/services/ethereumService.js
const { getEthereumContract } = require('../config/blockchain');

/**
 * Registra un evento vehicular en la blockchain de Ethereum.
 * @param {string} _vin - Número de identificación del vehículo.
 * @param {string} _placa - Placa del vehículo.
 * @param {string} _hashDocumento - Hash del documento asociado al evento.
 * @param {number} _fechaEvento - Marca de tiempo del evento (timestamp Unix).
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
 * @returns {Promise<string>} El hash de la transacción de Ethereum.
 * @throws {Error} Si hay un error al interactuar con el contrato.
 */
const registrarEventoVehicular = async (
    _vin, _placa, _hashDocumento, _fechaEvento, _propietarioHash,
    _soatVigente, _tecnomecanicaVigente, _impuestosAlDia, _prendasAlDia, _multasPendientes,
    _estadoRegistro, _responsableRegistroHash, _tipoEvento,
    _marca, _modelo, _linea, _color
) => {
    try {
        const contract = getEthereumContract();
        if (!contract) throw new Error('Contrato de Ethereum no inicializado.');

        // Envía la transacción
        const tx = await contract.registrarEventoVehicular(
            _vin, _placa, _hashDocumento, _fechaEvento, _propietarioHash,
            _soatVigente, _tecnomecanicaVigente, _impuestosAlDia, _prendasAlDia, _multasPendientes,
            _estadoRegistro, _responsableRegistroHash, _tipoEvento,
            _marca, _modelo, _linea, _color
        );
        await tx.wait(); // Espera que la transacción sea minada y confirmada
        console.log(`Evento vehicular [${_tipoEvento}] para VIN: ${_vin} registrado en Ethereum. Transacción: ${tx.hash}`);
        return tx.hash;
    } catch (error) {
        console.error('Error al registrar evento vehicular en Ethereum:', error);
        throw error;
    }
};

/**
 * Obtiene la información detallada y el historial de un vehículo desde Ethereum.
 * @param {string} _identificador - VIN o placa del vehículo.
 * @returns {Promise<Object|null>} La información del vehículo formateada o null si no se encuentra.
 * @throws {Error} Si hay un error al interactuar con el contrato.
 */
const obtenerInfoVehiculoYHistorial = async (_identificador) => {
    try {
        const contract = getEthereumContract();
        if (!contract) throw new Error('Contrato de Ethereum no inicializado.');

        const info = await contract.obtenerInfoVehiculoYHistorial(_identificador);
        
        // Verificar si el vehículo fue encontrado (el contrato puede devolver un VIN vacío si no existe)
        if (!info || info.vin === '') {
            return null;
        }

        console.log(`Información y historial del vehículo ${_identificador} obtenidos de Ethereum.`);
        
        // Formatear la información, convirtiendo BigNumber a string para campos relevantes
        const formattedInfo = {
            vin: info.vin,
            placa: info.placa,
            marca: info.marca,
            modelo: info.modelo,
            linea: info.linea,
            color: info.color,
            historial: info.historial.map(event => ({
                idEvento: event.idEvento.toString(), // Convertir BigNumber a string
                tipoEvento: event.tipoEvento,
                hashDocumento: event.hashDocumento,
                fechaEvento: event.fechaEvento.toString(), // Convertir BigNumber a string
                propietarioHash: event.propietarioHash,
                soatVigenteAlEvento: event.soatVigenteAlEvento,
                tecnomecanicaVigenteAlEvento: event.tecnomecanicaVigenteAlEvento,
                impuestosAlDiaAlEvento: event.impuestosAlDiaAlEvento,
                prendasAlDiaAlEvento: event.prendasAlDiaAlEvento,
                multasPendientesAlEvento: event.multasPendientesAlEvento,
                estadoRegistro: event.estadoRegistro,
                responsableRegistroHash: event.responsableRegistroHash
            })),
            currentPropietarioHash: info.currentPropietarioHash // Asegúrate de incluir el propietario actual
        };
        return formattedInfo;
    } catch (error) {
        console.error(`Error al obtener información del vehículo ${_identificador} de Ethereum:`, error);
        throw error;
    }
};

/**
 * Obtiene el hash del propietario actual de un vehículo desde Ethereum.
 * @param {string} _identificador - VIN o placa del vehículo.
 * @returns {Promise<string>} El hash del propietario actual.
 * @throws {Error} Si el vehículo no se encuentra o hay un error al interactuar con el contrato.
 */
const obtenerPropietarioActual = async (_identificador) => {
    try {
        const contract = getEthereumContract();
        if (!contract) throw new Error('Contrato de Ethereum no inicializado.');

        const propietarioHash = await contract.obtenerPropietarioActual(_identificador);
        console.log(`Hash del propietario actual de ${_identificador} obtenido de Ethereum.`);
        return propietarioHash;
    } catch (error) {
        console.error(`Error al obtener propietario actual de ${_identificador} de Ethereum:`, error);
        throw error;
    }
};

module.exports = {
    registrarEventoVehicular,
    obtenerInfoVehiculoYHistorial,
    obtenerPropietarioActual
};
