// Importa la configuración de blockchain para saber si usar mocks
const { USE_MOCKS } = require('../config/blockchain'); 

// Importa los servicios de Ethereum y Fabric. Condicionalmente carga el mock o el real.
const ethereumService = USE_MOCKS 
    ? require('../services/ethereumService.mock') // Carga el mock si USE_MOCKS es true
    : require('../services/ethereumService');    // Carga el servicio real si USE_MOCKS es false

const fabricService = USE_MOCKS
    ? require('../services/fabricService.mock')  // Carga el mock si USE_MOCKS es true
    : require('../services/fabricService');      // Carga el servicio real si USE_MOCKS es false


const { generateKeccak256Hash } = require('../utils/hashUtils');
const TransferRequest = require('../models/TransferRequest');
const User = require('../models/User'); 
const VehiculosIndex = require('../models/VehiculosIndex')

// @desc    Consulta pública del historial de un vehículo
// @route   GET /api/vehicles/:identifier/history
// @access  Public
const getVehicleHistory = async (req, res) => {
    try {
        const { identifier } = req.params; // Puede ser VIN o Placa

        if (!identifier) {
            return res.status(400).json({ message: 'Identificador (VIN o Placa) es requerido.' });
        }

        const vehicleInfo = await ethereumService.obtenerInfoVehiculoYHistorial(identifier);

        if (!vehicleInfo || !vehicleInfo.vin) { // Los mocks podrían devolver null o un objeto sin vin
            return res.status(404).json({ message: `Vehículo con identificador ${identifier} no encontrado.` });
        }

        res.status(200).json(vehicleInfo);
    } catch (error) {
        console.error('Error al obtener historial del vehículo:', error.message);
        res.status(500).json({ message: 'Error del servidor al obtener historial del vehículo.' });
    }
};

// @desc    Registra la inscripción inicial de un vehículo
// @route   POST /api/vehicles/initial-registration
// @access  Private (Organismo de Tránsito)
const registerInitialVehicle = async (req, res) => {
    // req.user viene del middleware 'protect'
    if (req.user.role !== 'organismo_transito') {
        return res.status(403).json({ message: 'Acceso denegado. Solo Organismo de Tránsito puede registrar vehículos.' });
    }

    const {
        vin, placa, marca, modelo, linea, color,
        cedulaPropietario, hashDocumento, fechaEvento,
        soatVigente, tecnomecanicaVigente, impuestosAlDia, prendasAlDia, multasPendientes
    } = req.body;

    // Validaciones básicas de entrada
    if (!vin || !placa || !cedulaPropietario || !hashDocumento || !fechaEvento || !marca) {
        return res.status(400).json({ message: 'Faltan campos obligatorios para la inscripción inicial.' });
    }

    try {
        const propietarioHash = generateKeccak256Hash(cedulaPropietario);
        const responsableRegistroHash = generateKeccak256Hash(req.user.responsableId); // Usamos el responsableId del usuario autenticado

        const estadoRegistro = "VALIDADO"; // Para MVP, asumimos que siempre se valida

        // 1. Registrar en Ethereum (blockchain pública)
        const ethTxHash = await ethereumService.registrarEventoVehicular(
            vin, placa, hashDocumento, fechaEvento, propietarioHash,
            soatVigente, tecnomecanicaVigente, impuestosAlDia, prendasAlDia, multasPendientes,
            estadoRegistro, responsableRegistroHash, "INSCRIPCION_INICIAL",
            marca, modelo, linea, color
        );

        // 2. Registrar en Fabric (blockchain privada), solo si Ethereum fue exitoso
        // Usamos registrarPropietarioPrivado para la inscripción inicial en Fabric
        await fabricService.registrarPropietarioPrivado(vin, cedulaPropietario);

        res.status(201).json({
            message: 'Vehículo registrado exitosamente con inscripción inicial.',
            ethTxHash,
            vin,
            propietarioHash
        });

        // 3. Crear/Actualizar el registro en la base de datos off-chain (VehiculosIndex)
        // Esto es crucial para que getMyVehicles funcione eficientemente en el entorno real.
        await VehiculosIndex.findOneAndUpdate(
            { vin: vin }, // Buscar por VIN
            {
                $set: {
                    vin: vin,
                    placa: placa,
                    marca: marca,
                    modelo: modelo,
                    linea: linea,
                    color: color,
                    currentPropietarioHash: propietarioHash,
                    currentPropietarioCedula: cedulaPropietario // Guardamos la cédula real aquí
                }
            },
            { upsert: true, new: true } // upsert: crea si no existe; new: devuelve el documento actualizado
        );

        res.status(201).json({
            message: 'Vehículo registrado exitosamente con inscripción inicial.',
            ethTxHash,
            vin,
            propietarioHash
        });

    } catch (error) {
        console.error('Error al registrar inscripción inicial del vehículo:', error.message);
        res.status(500).json({ message: `Error del servidor al registrar el vehículo: ${error.message}` });
    }
};

// @desc    Inicia una solicitud de traspaso por parte de un usuario (vendedor)
// @route   POST /api/vehicles/transfer-request
// @access  Private (Usuario con vehículo)
const initiateTransferRequest = async (req, res) => {
    // req.user viene del middleware 'protect'
    if (req.user.role !== 'usuario') {
        return res.status(403).json({ message: 'Acceso denegado. Solo usuarios pueden iniciar solicitudes de traspaso.' });
    }

    const { vehicleVIN, newOwnerCedula, documentHash } = req.body;
    const requesterCedula = req.user.cedula; // Cédula del usuario autenticado (vendedor)

    if (!vehicleVIN || !newOwnerCedula || !documentHash || !requesterCedula) {
        return res.status(400).json({ message: 'Faltan campos obligatorios para iniciar la solicitud de traspaso.' });
    }

    try {
        // 1. Verificar si el usuario autenticado es el propietario actual del vehículo en Ethereum
        const currentOwnerHashEth = await ethereumService.obtenerPropietarioActual(vehicleVIN);
        const requesterHash = generateKeccak256Hash(requesterCedula);

        if (currentOwnerHashEth !== requesterHash) {
            return res.status(403).json({ message: 'Usted no es el propietario registrado de este vehículo para iniciar un traspaso.' });
        }

        // 2. Prevenir solicitudes duplicadas: Verificar si ya existe una solicitud PENDIENTE para este VIN y vendedor
        const existingRequest = await TransferRequest.findOne({
            vehicleVIN,
            requesterUser: req.user._id, // Usamos el ID de usuario de MongoDB
            status: 'PENDING_ORG_TRANSITO_APPROVAL'
        });

        if (existingRequest) {
            return res.status(400).json({ message: 'Ya existe una solicitud de traspaso activa para este vehículo a su nombre. Espere a que sea procesada.' });
        }

        // 3. Verificar que la cédula del comprador corresponda a un usuario registrado
        const newOwnerUser = await User.findOne({ cedula: newOwnerCedula, role: 'usuario' });
        if (!newOwnerUser) {
            return res.status(400).json({ message: 'La cédula del comprador no corresponde a un usuario registrado en la plataforma.' });
        }


        // 4. Guardar la solicitud de traspaso en MongoDB
        const transferRequest = await TransferRequest.create({
            vehicleVIN,
            requesterUser: req.user._id,
            requesterCedula,
            newOwnerCedula,
            documentHash,
            status: 'PENDING_ORG_TRANSITO_APPROVAL'
        });

        res.status(201).json({
            message: 'Solicitud de traspaso iniciada exitosamente. Pendiente de aprobación por el Organismo de Tránsito.',
            requestId: transferRequest._id
        });

    } catch (error) {
        console.error('Error al iniciar solicitud de traspaso:', error.message);
        // Manejo específico para errores de índice único (duplicados de MongoDB)
        if (error.code === 11000) { // Código de error de duplicidad de MongoDB
            return res.status(400).json({ message: 'Ya existe una solicitud de traspaso activa para este vehículo a su nombre.' });
        }
        res.status(500).json({ message: `Error del servidor al iniciar la solicitud de traspaso: ${error.message}` });
    }
};

// @desc    Aprueba y registra un traspaso en las blockchains
// @route   POST /api/vehicles/complete-transfer
// @access  Private (Organismo de Tránsito)
const completeTransfer = async (req, res) => {
    // req.user viene del middleware 'protect'
    if (req.user.role !== 'organismo_transito') {
        return res.status(403).json({ message: 'Acceso denegado. Solo Organismo de Tránsito puede completar traspasos.' });
    }

    // Extraer y validar requestId primero
    const { requestId } = req.body;
    if (!requestId) {
        return res.status(400).json({ message: 'requestId es obligatorio.' });
    }

    let transferRequest;
    try {
        transferRequest = await TransferRequest.findById(requestId);
    } catch (dbError) {
        console.error('Error al buscar la solicitud de traspaso por ID:', dbError.message);
        return res.status(500).json({ message: 'Error del servidor al procesar la solicitud de traspaso.' });
    }

    if (!transferRequest || transferRequest.status !== 'PENDING_ORG_TRANSITO_APPROVAL') {
        return res.status(404).json({
            message: 'Solicitud de traspaso no encontrada o no está pendiente de aprobación.'
        });
    }

    // Solo después de validar requestId, extraemos y validamos los demás campos
    const {
        vin, placa, newOwnerCedula, documentHash, fechaEvento, // Datos para la blockchain pública
        soatVigente, tecnomecanicaVigente, impuestosAlDia, prendasAlDia, multasPendientes // Estados legales
    } = req.body;

    if (!vin || !placa || !newOwnerCedula || !documentHash || !fechaEvento) {
        return res.status(400).json({ message: 'Faltan campos obligatorios para completar el traspaso.' });
    }

    try {
        // Puedes añadir más validaciones aquí si los datos del req.body deben coincidir con la solicitud

        const nuevoPropietarioHash = generateKeccak256Hash(newOwnerCedula);
        const responsableRegistroHash = generateKeccak256Hash(req.user.responsableId);

        const estadoRegistro = "VALIDADO"; // Asumimos validado por el Organismo

        // 1. Registrar en Ethereum (blockchain pública)
        const ethTxHash = await ethereumService.registrarEventoVehicular(
            vin, placa, documentHash, fechaEvento, nuevoPropietarioHash,
            soatVigente, tecnomecanicaVigente, impuestosAlDia, prendasAlDia, multasPendientes,
            estadoRegistro, responsableRegistroHash, "TRASPASO",
            "", "", "", "" // Marca, modelo, linea, color vacíos para TRASPASO
        );

        // 2. Registrar en Fabric (blockchain privada), solo si Ethereum fue exitoso
        // Ahora usamos la función `actualizarPropietarioPrivado` para traspasos en Fabric
        await fabricService.actualizarPropietarioPrivado(vin, newOwnerCedula);

        // 3. Actualizar el estado de la solicitud en MongoDB
        transferRequest.status = 'COMPLETED';
        await transferRequest.save();
        // Alternativamente, se puede eliminar la solicitud si no necesitas un historial de solicitudes completadas
        // await TransferRequest.deleteOne({ _id: requestId });

        // 4. ACTUALIZAR EL REGISTRO EN LA BASE DE DATOS OFF-CHAIN (VehiculosIndex)
    // Esto es crucial para que getMyVehicles refleje el nuevo propietario.
    await VehiculosIndex.findOneAndUpdate(
        { vin: vin }, // Buscar el vehículo por su VIN
        {
            $set: {
                currentPropietarioHash: nuevoPropietarioHash,
                currentPropietarioCedula: newOwnerCedula // Actualizamos la cédula real del nuevo dueño
            }
        },
        { new: true, upsert: false } // new: devuelve el documento actualizado; upsert: no crear si no existe
    );


        res.status(200).json({
            message: 'Traspaso completado y registrado exitosamente en la blockchain.',
            ethTxHash,
            vin,
            nuevoPropietarioHash
        });

    } catch (error) {
        console.error('Error al completar el traspaso:', error.message);
        res.status(500).json({ message: `Error del servidor al completar el traspaso: ${error.message}` });
    }
};

// @desc    Obtiene los vehículos que un usuario autenticado posee actualmente
// @route   GET /api/users/me/vehicles
// @access  Private (Usuario con rol 'usuario')
// @desc    Obtiene los vehículos que un usuario autenticado posee actualmente
// @route   GET /api/users/me/vehicles
// @access  Private (Usuario con rol 'usuario')
const getMyVehicles = async (req, res) => {
    // Verificar el rol del usuario
    if (req.user.role !== 'usuario') {
        return res.status(403).json({ message: 'Acceso denegado. Solo usuarios pueden ver sus vehículos.' });
    }

    // Obtener la cédula del usuario autenticado y su hash
    const currentUserCedula = req.user.cedula;
    const currentUserHash = generateKeccak256Hash(currentUserCedula);

    try {
        let ownedVehicles = [];

        // Lógica condicional para usar mocks o la base de datos off-chain
        if (USE_MOCKS) {
            // Si USE_MOCKS es true, usamos los datos mockeados del servicio Ethereum
            console.log('[getMyVehicles] Usando datos mockeados para vehículos.');
            const mockVehicleData = ethereumService.getMockVehiclesData();
            
            if (mockVehicleData) {
                // Iterar sobre los vehículos mockeados para encontrar los del propietario actual
                for (const vinKey in mockVehicleData) {
                    if (mockVehicleData.hasOwnProperty(vinKey)) {
                        const vehicle = mockVehicleData[vinKey];
                        if (vehicle.currentPropietarioHash === currentUserHash) {
                            ownedVehicles.push({
                                vin: vehicle.vin,
                                placa: vehicle.placa,
                                marca: vehicle.marca,
                                modelo: vehicle.modelo,
                                linea: vehicle.linea,
                                color: vehicle.color
                            });
                        }
                    }
                }
            } else {
                console.warn("Advertencia: Mocks de vehículos no accesibles en getMyVehicles. Devolviendo array vacío.");
            }
        } else {
            // Si USE_MOCKS es false, consultamos la base de datos off-chain (VehiculosIndex)
            console.log('[getMyVehicles] Usando base de datos off-chain (VehiculosIndex) para vehículos reales.');
            // Realizamos una consulta eficiente por el hash del propietario actual
            ownedVehicles = await VehiculosIndex.find({ currentPropietarioHash: currentUserHash }).lean();
        }

        // Lógica para verificar solicitudes de traspaso pendientes (común para mocks y real)
        // Esto se consulta siempre en MongoDB (modelo TransferRequest)
        const pendingTransferRequests = await TransferRequest.find({
            requesterUser: req.user._id, // El usuario actual es el vendedor
            status: 'PENDING_ORG_TRANSITO_APPROVAL',
            vehicleVIN: { $in: ownedVehicles.map(v => v.vin) } // Solo buscar para los VINs que ya posee
        });

        // Convertir las solicitudes pendientes a un Set para una búsqueda más rápida
        const pendingVins = new Set(pendingTransferRequests.map(req => req.vehicleVIN));

        // Enriquecer los vehículos con la bandera isTransferPending
        const enrichedVehicles = ownedVehicles.map(vehicle => ({
            ...vehicle,
            isTransferPending: pendingVins.has(vehicle.vin)
        }));

        // Enviar la respuesta con los vehículos enriquecidos
        res.status(200).json(enrichedVehicles);

    } catch (error) {
        console.error('Error al obtener los vehículos del usuario:', error.message);
        res.status(500).json({ message: 'Error del servidor al obtener sus vehículos.' });
    }
};

// @desc    Obtiene las solicitudes de traspaso pendientes para el Organismo de Tránsito
// @route   GET /api/organismo-transito/pending-transfers
// @access  Private (Organismo de Tránsito)
const getPendingTransferRequests = async (req, res) => {
    if (req.user.role !== 'organismo_transito') {
        return res.status(403).json({ message: 'Acceso denegado. Solo Organismo de Tránsito puede ver solicitudes pendientes.' });
    }

    try {
        const pendingRequests = await TransferRequest.find({ status: 'PENDING_ORG_TRANSITO_APPROVAL' })
                                        .populate('requesterUser', 'username email cedula'); 

        res.status(200).json(pendingRequests);
    } catch (error) {
        console.error('Error al obtener solicitudes de traspaso pendientes:', error.message);
        res.status(500).json({ message: 'Error del servidor al obtener solicitudes pendientes.' });
    }
};

// @desc    Rechaza una solicitud de traspaso pendiente
// @route   PUT /api/transfers/reject/:requestId
// @access  Private (Organismo de Tránsito)
const rejectTransferRequest = async (req, res) => {
    // req.user viene del middleware 'protect'
    if (req.user.role !== 'organismo_transito') {
        return res.status(403).json({ message: 'Acceso denegado. Solo Organismo de Tránsito puede rechazar solicitudes.' });
    }

    const { requestId } = req.params; // El ID de la solicitud a rechazar

    try {
        const transferRequest = await TransferRequest.findById(requestId);

        if (!transferRequest) {
            return res.status(404).json({ message: 'Solicitud de traspaso no encontrada.' });
        }

        // Solo se puede rechazar una solicitud que esté PENDIENTE
        if (transferRequest.status !== 'PENDING_ORG_TRANSITO_APPROVAL') {
            return res.status(400).json({ message: 'La solicitud no está pendiente de aprobación y no puede ser rechazada.' });
        }

        // Actualizar el estado de la solicitud en MongoDB a REJECTED
        transferRequest.status = 'REJECTED';
        await transferRequest.save();

        // NO HAY INTERACCIÓN CON LA BLOCKCHAIN AQUÍ.
        // La actualización en MongoDB es suficiente para liberar la solicitud
        // y para que getMyVehicles ya no la considere 'isTransferPending'.

        res.status(200).json({ message: 'Solicitud de traspaso rechazada exitosamente.' });

    } catch (error) {
        console.error('Error al rechazar la solicitud de traspaso:', error.message);
        res.status(500).json({ message: `Error del servidor al rechazar la solicitud: ${error.message}` });
    }
};

module.exports = {
    getVehicleHistory,
    registerInitialVehicle,
    initiateTransferRequest,
    completeTransfer,
    getMyVehicles,
    getPendingTransferRequests,
    rejectTransferRequest
};