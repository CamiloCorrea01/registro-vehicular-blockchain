import api from './api'; 

const vehicleService = {
  /**
   * Flujo 1: Consulta de Trazabilidad Pública de un Vehículo.
   * Este endpoint también devuelve los detalles básicos del vehículo (VIN, placa, marca, modelo, color).
   * @param {string} identifier - Placa o VIN del vehículo.
   * @returns {Promise<object>} - Datos del historial y detalles del vehículo.
   */
  getVehicleHistory: async (identifier) => {
    try {
      const response = await api.get(`/vehicles/${identifier}/history`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Obtiene como la placa por su VIN.
   * @param {string} vin - 
   * @returns {Promise<{placa: string, vin?: string, marca?: string, modelo?: string}>} 
   */
  getVehicleDetailsByVin: async (vin) => {
    try {
      
      const response = await api.get(`/vehicles/${vin}/history`);

      if (response.data && response.data.placa) {
        return {
          vin: response.data.vin, 
          placa: response.data.placa,
          marca: response.data.marca, 
          modelo: response.data.modelo,
          color: response.data.color,
        };
      } else {
        console.warn(`[VehicleService] No se encontró la placa o los detalles completos en la respuesta del historial para VIN ${vin}:`, response.data);
        throw new Error('No se pudieron obtener los detalles completos del vehículo (placa no encontrada).');
      }
    } catch (error) {
      console.error(`[VehicleService] Error al obtener detalles del vehículo por VIN ${vin}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Flujo 2: Inscripción Inicial de un Vehículo Nuevo (Organismo de Tránsito).
   * @param {object} vehicleData 
   * @returns {Promise<object>} 
   */
  initialRegistration: async (vehicleData) => {
    try {
      const response = await api.post('/vehicles/initial-registration', vehicleData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Flujo 3: Solicitud de Traspaso (Usuario Propietario).
   * @param {object} transferData 
   * @returns {Promise<object>} 
   */
  requestTransfer: async (transferData) => {
    try {
      const response = await api.post('/vehicles/transfer-request', transferData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Flujo 3: Listar vehículos del usuario actual.
   * @returns {Promise<Array<object>>} 
   */
  getMyVehicles: async () => {
    try {
      const response = await api.get('/vehicles/me/vehicles');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Flujo 4: Verificación de Solicitudes Pendientes (Organismo de Tránsito).
   * @returns {Promise<Array<object>>} 
   */
  getPendingTransfers: async () => {
    try {
      const response = await api.get('/organismo-transito/pending-transfers');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Flujo 4: Completar Traspaso (Organismo de Tránsito).
   * @param {object} transferCompletionData - 
   * @returns {Promise<object>} - 
   */
  completeTransfer: async (transferCompletionData) => {
    try {
      const response = await api.post('/vehicles/complete-transfer', transferCompletionData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * adicional: Rechazar una solicitud de traspaso pendiente (Organismo de Tránsito).
   * @param {string} requestId 
   * @returns {Promise<object>} 
   */
  rejectTransfer: async (requestId) => {
    try {
      const response = await api.put(`organismo-transito/reject/${requestId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default vehicleService;