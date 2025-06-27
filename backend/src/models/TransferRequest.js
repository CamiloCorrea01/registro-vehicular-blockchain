//  registro temporal para evitar que el mismo usuario inicie múltiples solicitudes para el mismo vehículo

const mongoose = require('mongoose');

const TransferRequestSchema = new mongoose.Schema({
    vehicleVIN: { // VIN del vehículo para el que se solicita el traspaso
        type: String,
        required: true,
        trim: true
    },
    requesterUser: { // ID del usuario que inicia la solicitud (el vendedor)
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    requesterCedula: { // Cédula del usuario que inicia (para comparación con propietarioHash)
        type: String,
        required: true,
        trim: true
    },
    newOwnerCedula: { // Cédula del nuevo propietario (comprador)
        type: String,
        required: true,
        trim: true
    },
    documentHash: { // Hash del documento 
        type: String,
        required: true,
        trim: true
    },
    status: { // Estado de la solicitud 
        type: String,
        enum: ['PENDING_ORG_TRANSITO_APPROVAL', 'COMPLETED', 'REJECTED'],
        default: 'PENDING_ORG_TRANSITO_APPROVAL'
    },

}, {
    timestamps: true 
});

// Asegura que solo puede haber una solicitud PENDIENTE por VIN y Requester
TransferRequestSchema.index({ vehicleVIN: 1, requesterUser: 1, status: 1 }, { unique: true, partialFilterExpression: { status: 'PENDING_ORG_TRANSITO_APPROVAL' } });

const TransferRequest = mongoose.model('TransferRequest', TransferRequestSchema);

module.exports = TransferRequest;