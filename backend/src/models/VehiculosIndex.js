const mongoose = require('mongoose');

const VehiculosIndexSchema = mongoose.Schema(
    {
        vin: {
            type: String,
            required: true,
            unique: true 
        },
        placa: {
            type: String,
            required: true,
            unique: true 
        },
        marca: {
            type: String,
            required: true
        },
        modelo: {
            type: String,
            required: true
        },
        linea: {
            type: String,
            required: true
        },
        color: {
            type: String,
            required: true
        },
        currentPropietarioHash: {
            type: String,
            required: true,
            index: true 
        },
        currentPropietarioCedula: { 
            type: String,
            required: true
        }
    },
    {
        timestamps: true 
    }
);

module.exports = mongoose.model('VehiculosIndex', VehiculosIndexSchema);