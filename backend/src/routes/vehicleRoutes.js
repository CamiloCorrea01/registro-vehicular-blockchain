const express = require('express');
const {
    getVehicleHistory,
    registerInitialVehicle,
    initiateTransferRequest,
    completeTransfer,
    getMyVehicles,
} = require('../controllers/vehicleController');
const { protect, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

// Rutas Públicas
router.get('/:identifier/history', getVehicleHistory); // Consulta de trazabilidad pública

// Rutas Protegidas - Requieren autenticación y roles específicos
router.post('/initial-registration', protect, authorizeRole('organismo_transito'), registerInitialVehicle);
router.post('/transfer-request', protect, authorizeRole('usuario'), initiateTransferRequest);
router.post('/complete-transfer', protect, authorizeRole('organismo_transito'), completeTransfer);

// Rutas de Usuario Específicas
router.get('/me/vehicles', protect, authorizeRole('usuario'), getMyVehicles);


module.exports = router;