
const express = require('express');
const { protect, authorizeRole } = require('../middleware/authMiddleware');
const { getPendingTransferRequests } = require('../controllers/vehicleController');

const router = express.Router();

// Ruta para obtener solicitudes de traspaso pendientes para el Organismo de Tránsito
router.get('/pending-transfers', protect, authorizeRole('organismo_transito'), getPendingTransferRequests);

module.exports = router;