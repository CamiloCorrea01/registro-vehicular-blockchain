// src/services/fabricService.js
const { getFabricChaincode } = require('../config/blockchain');

/**
 * Registra un propietario privado para un VIN en el ledger de Fabric.
 * Esto se usara para la inscripción inicial.
 * @param {string} vin - El VIN del vehículo.
 * @param {string} cedulaPropietario - La cédula real del propietario.
 * @returns {Promise<string>} El resultado de la transacción.
 * @throws {Error} Si hay un error al interactuar con el chaincode.
 */
const registrarPropietarioPrivado = async (vin, cedulaPropietario) => {
    try {
        const contract = getFabricChaincode();
        if (!contract) throw new Error('Chaincode de Fabric no inicializado.');

        // Envía la transacción al chaincode de Fabric
        // Asume que la función en el chaincode se llama 'RegistrarPropietarioPrivado'
        const result = await contract.submitTransaction('RegistrarPropietarioPrivado', vin, cedulaPropietario);
        console.log(`Propietario privado para VIN: ${vin} registrado en Fabric. Resultado: ${result.toString()}`);
        return result.toString();
    } catch (error) {
        console.error('Error al registrar propietario privado en Fabric:', error);
        throw error;
    }
};

/**
 * Actualiza el propietario privado de un VIN existente en el ledger de Fabric.
 * Esto se usara para traspasos.
 * @param {string} vin - El VIN del vehículo.
 * @param {string} nuevaCedula - La nueva cédula real del propietario.
 * @returns {Promise<string>} El resultado de la transacción.
 * @throws {Error} Si hay un error al interactuar con el chaincode.
 */
const actualizarPropietarioPrivado = async (vin, nuevaCedula) => {
    try {
        const contract = getFabricChaincode();
        if (!contract) throw new Error('Chaincode de Fabric no inicializado.');

        // Envía la transacción al chaincode de Fabric
        // Asume que la función en el chaincode se llama 'ActualizarPropietario'
        const result = await contract.submitTransaction('ActualizarPropietario', vin, nuevaCedula);
        console.log(`Propietario privado para VIN: ${vin} actualizado a ${nuevaCedula} en Fabric. Resultado: ${result.toString()}`);
        return result.toString();
    } catch (error) {
        console.error('Error al actualizar propietario privado en Fabric:', error);
        throw error;
    }
};

/**
 * Lee la información del propietario privado de un VIN desde el ledger de Fabric.
 * @param {string} vin - El VIN del vehículo a consultar.
 * @returns {Promise<Object|null>} El objeto de datos del propietario (parseado de JSON) o null si no se encuentra.
 * @throws {Error} Si hay un error al interactuar con el chaincode.
 */
const leerPropietarioPrivado = async (vin) => {
    try {
        const contract = getFabricChaincode();
        if (!contract) throw new Error('Chaincode de Fabric no inicializado.');

        // Evalúa la transacción (solo lectura, no modifica el ledger)
        // Asume que la función en el chaincode se llama 'LeerPropietarioPrivado'
        const result = await contract.evaluateTransaction('LeerPropietarioPrivado', vin);
        const parsedResult = result.length > 0 ? JSON.parse(result.toString()) : null;
        console.log(`Propietario privado para VIN: ${vin} leído de Fabric. Resultado:`, parsedResult);
        return parsedResult;
    } catch (error) {
        console.error('Error al leer propietario privado de Fabric:', error);
        throw error;
    }
};

module.exports = {
    registrarPropietarioPrivado,
    actualizarPropietarioPrivado, 
    leerPropietarioPrivado
};
