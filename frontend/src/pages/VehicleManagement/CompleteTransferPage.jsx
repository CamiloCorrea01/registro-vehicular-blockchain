import React, { useState, useEffect } from 'react';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService';
import { useLocation, useNavigate } from 'react-router-dom';

const CompleteTransferPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // Obtener los datos de la solicitud desde el estado de la navegación
  const { requestData } = location.state || {};

  const [formData, setFormData] = useState({
    requestId: requestData?._id || '',
    vin: requestData?.vin || '',
    placa: requestData?.placa || '',
    newOwnerCedula: requestData?.buyerCedula || '', // El comprador es el nuevo dueño
    documentHash: requestData?.contractHash || '',
    fechaEvento: new Date().getTime(), // Timestamp actual
    soatVigente: true,
    tecnomecanicaVigente: true,
    impuestosAlDia: true,
    prendasAlDia: true,
    multasPendientes: false,
    documentacionVerificada: false, // Checkbox para el organismo de tránsito
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Redirigir si no hay datos de solicitud
  useEffect(() => {
    if (!requestData) {
      setError('No se ha seleccionado una solicitud de traspaso para procesar.');
      // Opcional: redirigir a la lista de solicitudes pendientes
      setTimeout(() => navigate('/organismo-transito/pending-transfers'), 2000);
    }
  }, [requestData, navigate]);


  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!formData.documentacionVerificada) {
      setError('Debes confirmar que la documentación ha sido verificada presencialmente.');
      setLoading(false);
      return;
    }
    if (!formData.requestId || !formData.vin || !formData.placa || !formData.newOwnerCedula || !formData.documentHash) {
      setError('Faltan datos esenciales de la solicitud. Por favor, asegúrate de que la solicitud esté completa.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        requestId: formData.requestId,
        vin: formData.vin,
        placa: formData.placa,
        newOwnerCedula: formData.newOwnerCedula,
        documentHash: formData.documentHash,
        fechaEvento: formData.fechaEvento,
        soatVigente: formData.soatVigente,
        tecnomecanicaVigente: formData.tecnomecanicaVigente,
        impuestosAlDia: formData.impuestosAlDia,
        prendasAlDia: formData.prendasAlDia,
        multasPendientes: formData.multasPendientes,
      };

      const response = await vehicleService.completeTransfer(payload);
      setSuccess(response.message || 'Traspaso registrado exitosamente en la blockchain.');
      // Opcional: redirigir o limpiar formulario
      setTimeout(() => navigate('/organismo-transito/pending-transfers'), 2000);
    } catch (err) {
      console.error('Error completing transfer:', err);
      setError(err || 'Error al completar el traspaso. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (!requestData && !error) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <p className="text-gray-700">Cargando solicitud...</p>
        </div>
    );
  }


  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Completar Registro de Traspaso</h1>

        <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
          {success && <p className="text-green-600 text-sm mb-4">{success}</p>}

          <p className="text-gray-700 mb-4">
            Revisa los detalles de la solicitud y confirma el traspaso en la blockchain.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Información de la Solicitud (solo lectura) */}
            <div className="border p-4 rounded-md bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Detalles de la Solicitud</h3>
                <p><strong>ID Solicitud:</strong> {formData.requestId}</p>
                <p><strong>VIN:</strong> {formData.vin}</p>
                <p><strong>Placa:</strong> {formData.placa}</p>
                <p><strong>Cédula del Nuevo Propietario:</strong> {formData.newOwnerCedula}</p>
                <p><strong>Hash del Contrato:</strong> {formData.documentHash}</p>
            </div>

            {/* Checkbox de Verificación Presencial (CRÍTICO) */}
            <div className="flex items-center mt-4">
              <input
                id="documentacionVerificada"
                name="documentacionVerificada"
                type="checkbox"
                checked={formData.documentacionVerificada}
                onChange={handleChange}
                required // Hacerlo obligatorio
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor="documentacionVerificada" className="ml-2 block text-sm font-medium text-gray-900">
                He verificado la documentación y la identidad presencialmente
              </label>
            </div>

            {/* Checkboxes de Estados Legales del Vehículo al momento del Traspaso */}
            <h3 className="text-lg font-semibold text-gray-800 pt-4">Estado del Vehículo al Traspaso</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center">
                <input
                  id="soatVigente"
                  name="soatVigente"
                  type="checkbox"
                  checked={formData.soatVigente}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="soatVigente" className="ml-2 block text-sm text-gray-900">SOAT Vigente</label>
              </div>
              <div className="flex items-center">
                <input
                  id="tecnomecanicaVigente"
                  name="tecnomecanicaVigente"
                  type="checkbox"
                  checked={formData.tecnomecanicaVigente}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="tecnomecanicaVigente" className="ml-2 block text-sm text-gray-900">Tecnomecánica Vigente</label>
              </div>
              <div className="flex items-center">
                <input
                  id="impuestosAlDia"
                  name="impuestosAlDia"
                  type="checkbox"
                  checked={formData.impuestosAlDia}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="impuestosAlDia" className="ml-2 block text-sm text-gray-900">Impuestos al Día</label>
              </div>
              <div className="flex items-center">
                <input
                  id="prendasAlDia"
                  name="prendasAlDia"
                  type="checkbox"
                  checked={formData.prendasAlDia}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="prendasAlDia" className="ml-2 block text-sm text-gray-900">Prendas al Día</label>
              </div>
              <div className="flex items-center">
                <input
                  id="multasPendientes"
                  name="multasPendientes"
                  type="checkbox"
                  checked={formData.multasPendientes}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="multasPendientes" className="ml-2 block text-sm text-gray-900">Multas Pendientes</label>
              </div>
            </div>


            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              disabled={loading}
            >
              {loading ? 'Completando Traspaso...' : 'Aprobar y Registrar Traspaso'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompleteTransferPage;