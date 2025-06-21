// backend/src/services/fabricService.js
const { getFabricChaincode, getFabricGateway } = require('../config/blockchain');

const registrarPropietarioPrivado = async (vin, cedulaPropietario) => {
    try {
        const contract = getFabricChaincode();
        if (!contract) throw new Error('Chaincode de Fabric no inicializado.');

        // Submit transaction
        // Argumentos de la función RegistrarPropietarioPrivado en tu chaincode Go
        const result = await contract.submitTransaction('RegistrarPropietarioPrivado', vin, cedulaPropietario);
        console.log(`✅ Propietario privado para VIN: ${vin} registrado en Fabric. Resultado: ${result.toString()}`);
        return result.toString();
    } catch (error) {
        console.error('❌ Error al registrar propietario privado en Fabric:', error);
        throw error;
    }
};

const leerPropietarioPrivado = async (vin) => {
    try {
        const contract = getFabricChaincode();
        if (!contract) throw new Error('Chaincode de Fabric no inicializado.');

        // Evaluate transaction (no modifica el ledger)
        const result = await contract.evaluateTransaction('LeerPropietarioPrivado', vin);
        console.log(`✅ Propietario privado para VIN: ${vin} leído de Fabric. Resultado: ${result.toString()}`);
        return JSON.parse(result.toString()); // El chaincode devuelve un JSON
    } catch (error) {
        console.error('❌ Error al leer propietario privado de Fabric:', error);
        throw error;
    }
};

module.exports = {
    registrarPropietarioPrivado,
    leerPropietarioPrivado
};