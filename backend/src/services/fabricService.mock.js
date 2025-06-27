
// Este es un mock simulado del SDK de Hyperledger Fabric.
// En un entorno real, estas funciones interactuarían con una red Fabric.

const path = require('path');
const fs = require('fs');
// const { Wallets, Gateway } = require('fabric-network'); // No se usan directamente en el mock, pero pueden estar por contexto

// --- Mock de datos del "ledger" de Fabric ---
const FABRIC_MOCK_LEDGER_DATA = {
    // VIN123 actualmente propiedad de "usuario1" (cedula: "123456789")
    "VIN123": {
        vin: "VIN123",
        propietarioCedula: "123456789", // Coincide con usuario1
        documentosPrivados: {
            tituloPropiedadHash: "hash_titulo_privado_vin123",
            contratoCompraVentaHash: "hash_contrato_privado_vin123"
        }
    },
    // VIN456 actualmente propiedad de "nuevo_usuario" (cedula: "987654321")
    "VIN456": {
        vin: "VIN456",
        propietarioCedula: "987654321", // Coincide con nuevo_usuario
        documentosPrivados: {
            tituloPropiedadHash: "hash_titulo_privado_vin456",
            contratoCompraVentaHash: "hash_contrato_privado_vin456"
        }
    }
};

// --- Mock de credenciales y conexión ---
const ccpPath = path.resolve(__dirname, '..', '..', 'fabric-network', 'connection-org1.json');
const walletPath = path.resolve(__dirname, '..', '..', 'fabric-network', 'wallet');

// Objeto que simula el Gateway y su método 'connect'
const mockGatewayInstance = { // Renombrado a mockGatewayInstance para mayor claridad
    // Este método 'getNetwork' simula el resultado de Gateway.connect().getNetwork()
    getNetwork: async (channelName) => {
        console.log(`[MOCK FABRIC] Simulating getNetwork for channel: ${channelName}`);
        return {
            // Este método 'getContract' simula el resultado de Network.getContract()
            getContract: async (chaincodeName) => {
                console.log(`[MOCK FABRIC] Simulating getContract for chaincode: ${chaincodeName}`);
                return {
                    // Simula la función 'submitTransaction' del chaincode
                    submitTransaction: async (functionName, ...args) => {
                        console.log(`[MOCK FABRIC] Simulating submitTransaction: ${functionName} with args: ${args.join(', ')}`);
                        switch (functionName) {
                            case 'RegistrarPropietario': 
                                const vin = args[0];
                                const cedulaPropietario = args[1];
                                const docHashPrivado = args[2] || "mock_private_doc_hash";

                                if (!vin || !cedulaPropietario) {
                                    throw new Error('VIN y cédula de propietario son requeridos para RegistrarPropietario.');
                                }

                                FABRIC_MOCK_LEDGER_DATA[vin] = {
                                    vin: vin,
                                    propietarioCedula: cedulaPropietario,
                                    documentosPrivados: {
                                        tituloPropiedadHash: docHashPrivado,
                                        contratoCompraVentaHash: `contrato_${vin}_${cedulaPropietario}`
                                    }
                                };
                                console.log(`[MOCK FABRIC] Propietario para VIN ${vin} registrado como ${cedulaPropietario}.`);
                                return Buffer.from(JSON.stringify({ success: true, message: `Propietario ${cedulaPropietario} registrado para VIN ${vin}.` }));

                            case 'ActualizarPropietario':
                                const updateVin = args[0];
                                const newCedula = args[1];
                                const updateDocHashPrivado = args[2] || "mock_private_doc_hash_update";

                                if (!updateVin || !newCedula) {
                                    throw new Error('VIN y nueva cédula son requeridos para ActualizarPropietario.');
                                }
                                if (!FABRIC_MOCK_LEDGER_DATA[updateVin]) {
                                    throw new Error(`[MOCK FABRIC] Vehículo con VIN ${updateVin} no encontrado en el ledger privado.`);
                                }

                                FABRIC_MOCK_LEDGER_DATA[updateVin].propietarioCedula = newCedula;
                                FABRIC_MOCK_LEDGER_DATA[updateVin].documentosPrivados.contratoCompraVentaHash = `contrato_traspaso_${updateVin}_${newCedula}`;
                                console.log(`[MOCK FABRIC] Propietario para VIN ${updateVin} actualizado a ${newCedula}.`);
                                return Buffer.from(JSON.stringify({ success: true, message: `Propietario ${newCedula} actualizado para VIN ${updateVin}.` }));

                            default:
                                throw new Error(`[MOCK FABRIC] Función de chaincode no simulada: ${functionName}`);
                        }
                    },
                    // Simula la función 'evaluateTransaction' del chaincode (solo lectura)
                    evaluateTransaction: async (functionName, ...args) => {
                        console.log(`[MOCK FABRIC] Simulating evaluateTransaction: ${functionName} with args: ${args.join(', ')}`);
                        switch (functionName) {
                            case 'ConsultarPropietario': 
                                const vinConsulta = args[0];
                                if (!vinConsulta) {
                                    throw new Error('VIN es requerido para ConsultarPropietario.');
                                }
                                const vehicleData = FABRIC_MOCK_LEDGER_DATA[vinConsulta];
                                if (!vehicleData) {
                                    console.warn(`[MOCK FABRIC] VIN ${vinConsulta} no encontrado en datos privados.`);
                                    return Buffer.from(JSON.stringify({ propietarioCedula: null })); 
                                }
                                return Buffer.from(JSON.stringify(vehicleData));
                            
                            default:
                                throw new Error(`[MOCK FABRIC] Función de chaincode de consulta no simulada: ${functionName}`);
                        }
                    }
                };
            }
        };
    },
    // Este método 'disconnect' simula el Gateway.disconnect()
    disconnect: () => {
        console.log('[MOCK FABRIC] Simulating gateway disconnect...');
    }
};

/**
 * Conecta al mock de la red Fabric.
 * @returns {Promise<object>} Un objeto de Gateway simulado con getNetwork y disconnect.
 */
const connectToFabric = async () => {
    // **CORRECCIÓN AQUÍ:** Ahora devolvemos el mockGatewayInstance que simula el resultado de Gateway.connect()
    console.log('[MOCK FABRIC] Simulating connectToFabric returning mock gateway instance...');
    return mockGatewayInstance; // Retornamos el objeto que tiene .getNetwork() y .disconnect()
};

/**
 * Envía una transacción de registro de propietario al mock de Fabric.
 * @param {string} vin El VIN del vehículo.
 * @param {string} cedulaPropietario La cédula del propietario.
 * @returns {Promise<string>} El ID de la transacción.
 */
const registrarPropietarioPrivado = async (vin, cedulaPropietario) => {
    let gateway; // Esta variable ahora contendrá 'mockGatewayInstance'
    try {
        gateway = await connectToFabric(); // gateway ahora es mockGatewayInstance
        const network = await gateway.getNetwork('mychannel'); // Esto ahora funcionará
        const contract = await network.getContract('vehiclenet'); 

        const resultBuffer = await contract.submitTransaction('RegistrarPropietario', vin, cedulaPropietario);
        const result = JSON.parse(resultBuffer.toString());
        
        if (result.success) {
            console.log(`[MOCK FABRIC SERVICE] Transacción 'RegistrarPropietario' exitosa para VIN ${vin} y cédula ${cedulaPropietario}.`);
            return `mock_fabric_tx_${Date.now()}`;
        } else {
            throw new Error(`Error en el mock de Fabric al registrar propietario: ${result.message}`);
        }
    } catch (error) {
        console.error(`[MOCK FABRIC SERVICE] Error al registrar propietario privado: ${error}`);
        throw error;
    } finally {
        if (gateway && gateway.disconnect) { // Asegurarse de que disconnect exista
            gateway.disconnect();
        }
    }
};

/**
 * Envía una transacción de actualización de propietario (traspaso) al mock de Fabric.
 * @param {string} vin El VIN del vehículo.
 * @param {string} newOwnerCedula La cédula del nuevo propietario.
 * @returns {Promise<string>} El ID de la transacción.
 */
const actualizarPropietarioPrivado = async (vin, newOwnerCedula) => {
    let gateway;
    try {
        gateway = await connectToFabric();
        const network = await gateway.getNetwork('mychannel');
        const contract = await network.getContract('vehiclenet');

        const resultBuffer = await contract.submitTransaction('ActualizarPropietario', vin, newOwnerCedula);
        const result = JSON.parse(resultBuffer.toString());

        if (result.success) {
            console.log(`[MOCK FABRIC SERVICE] Transacción 'ActualizarPropietario' exitosa para VIN ${vin} y nueva cédula ${newOwnerCedula}.`);
            return `mock_fabric_tx_${Date.now()}`;
        } else {
            throw new Error(`Error en el mock de Fabric al actualizar propietario: ${result.message}`);
        }
    } catch (error) {
        console.error(`[MOCK FABRIC SERVICE] Error al actualizar propietario privado: ${error}`);
        throw error;
    } finally {
        if (gateway && gateway.disconnect) {
            gateway.disconnect();
        }
    }
};

/**
 * Consulta el propietario privado de un vehículo en el mock de Fabric.
 * @param {string} vin El VIN del vehículo a consultar.
 * @returns {Promise<string|null>} La cédula del propietario o null si no se encuentra.
 */
const obtenerPropietarioPrivado = async (vin) => {
    let gateway;
    try {
        gateway = await connectToFabric();
        const network = await gateway.getNetwork('mychannel');
        const contract = await network.getContract('vehiclenet');

        const resultBuffer = await contract.evaluateTransaction('ConsultarPropietario', vin);
        const result = JSON.parse(resultBuffer.toString());
        
        if (result && result.propietarioCedula) {
            console.log(`[MOCK FABRIC SERVICE] Propietario privado encontrado para VIN ${vin}: ${result.propietarioCedula}`);
            return result.propietarioCedula;
        } else {
            console.log(`[MOCK FABRIC SERVICE] No se encontró propietario privado para VIN ${vin}.`);
            return null;
        }
    } catch (error) {
        console.error(`[MOCK FABRIC SERVICE] Error al obtener propietario privado: ${error}`);
        return null; 
    } finally {
        if (gateway && gateway.disconnect) {
            gateway.disconnect();
        }
    }
};

module.exports = {
    registrarPropietarioPrivado,
    actualizarPropietarioPrivado,
    obtenerPropietarioPrivado,
};
