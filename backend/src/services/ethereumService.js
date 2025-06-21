// backend/src/services/ethereumService.js
const { getEthereumContract } = require('../config/blockchain');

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
        await tx.wait(); // Espera a que la transacción sea minada y confirmada
        console.log(`✅ Evento vehicular [${_tipoEvento}] para VIN: ${_vin} registrado en Ethereum. Transacción: ${tx.hash}`);
        return tx.hash;
    } catch (error) {
        console.error('❌ Error al registrar evento vehicular en Ethereum:', error);
        throw error;
    }
};

const obtenerInfoVehiculoYHistorial = async (_identificador) => {
    try {
        const contract = getEthereumContract();
        if (!contract) throw new Error('Contrato de Ethereum no inicializado.');

        const info = await contract.obtenerInfoVehiculoYHistorial(_identificador);
        console.log(`✅ Información y historial del vehículo ${_identificador} obtenidos de Ethereum.`);
        // ethers.js devuelve structs como arrays con propiedades nombradas, convertirlos a objetos más planos si es necesario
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
            }))
        };
        return formattedInfo;
    } catch (error) {
        console.error(`❌ Error al obtener información del vehículo ${_identificador} de Ethereum:`, error);
        throw error;
    }
};

const obtenerPropietarioActual = async (_identificador) => {
    try {
        const contract = getEthereumContract();
        if (!contract) throw new Error('Contrato de Ethereum no inicializado.');

        const propietarioHash = await contract.obtenerPropietarioActual(_identificador);
        console.log(`✅ Hash del propietario actual de ${_identificador} obtenido de Ethereum.`);
        return propietarioHash;
    } catch (error) {
        console.error(`❌ Error al obtener propietario actual de ${_identificador} de Ethereum:`, error);
        throw error;
    }
};

module.exports = {
    registrarEventoVehicular,
    obtenerInfoVehiculoYHistorial,
    obtenerPropietarioActual
};