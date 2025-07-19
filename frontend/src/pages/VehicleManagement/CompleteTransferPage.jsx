import React, { useState, useEffect } from 'react';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const CompleteTransferPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { requestData } = location.state || {};

  const [formData, setFormData] = useState({
    requestId: requestData?._id || '',
    vin: requestData?.vehicleVIN || '',
    placa: requestData?.placa || '',
    newOwnerCedula: requestData?.newOwnerCedula || '',
    documentHash: requestData?.documentHash || '',
    fechaEvento: new Date().getTime(),
    soatVigente: true,
    tecnomecanicaVigente: true,
    impuestosAlDia: true,
    prendasAlDia: true,
    multasPendientes: false,
    documentacionVerificada: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [transactionDetails, setTransactionDetails] = useState(null); 
  const [showConfirmation, setShowConfirmation] = useState(false); 

  
  useEffect(() => {
    if (!requestData) {
      setError('No se ha seleccionado una solicitud de traspaso para procesar.');
      setTimeout(() => navigate('/organismo-transito/pending-transfers'), 2000);
    } else {
      setFormData(prevData => ({
        ...prevData,
        requestId: requestData._id || '',
        vin: requestData.vehicleVIN || '',
        placa: requestData.placa || '',
        newOwnerCedula: requestData.newOwnerCedula || '',
        documentHash: requestData.documentHash || '',
      }));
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
    setSuccessMessage('');
    setTransactionDetails(null);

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
      setSuccessMessage(response.message || 'Traspaso registrado exitosamente en la blockchain.');

      
      setTransactionDetails({
        hash: response.transactionHash, 
        placa: formData.placa,
        cedulaVendedor: requestData.requesterCedula, 
        cedulaComprador: formData.newOwnerCedula,
        hashContrato: formData.documentHash,
        message: 'Traspaso completado.' 
      });
      setShowConfirmation(true); 
    } catch (err) {
      console.error('Error completing transfer:', err);
      setError(err || 'Error al completar el traspaso. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    setError('');
    setSuccessMessage('');
    setTransactionDetails(null); 

    if (!formData.requestId) {
      setError('No se puede rechazar la solicitud sin un ID de solicitud.');
      setLoading(false);
      return;
    }

    try {
      
      const response = await vehicleService.rejectTransfer(formData.requestId);
      setSuccessMessage(response.message || 'Solicitud de traspaso rechazada.');
      
      setTransactionDetails({ message: response.message || 'Solicitud de traspaso cancelada.' });
      setShowConfirmation(true); 
    } catch (err) {
      console.error('Error rejecting transfer:', err);
      setError(err || 'Error al rechazar el traspaso. Inténtalo de nuevo.');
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

  
  if (showConfirmation) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col">
        <Header />
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex-grow flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-xl text-center border-t-4 border-violet-500">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">¡Operación Exitosa!</h2>
            <p className="text-lg text-green-600 mb-4">{successMessage}</p>

            
            {transactionDetails && transactionDetails.hash && (
              <>
                <p className="text-gray-700 mb-2">Traspaso completado.</p> 
                <p className="text-gray-700 mb-1"><strong>Placa:</strong> {transactionDetails.placa}</p>
                <p className="text-gray-700 mb-1"><strong>Cédula Vendedor:</strong> {transactionDetails.cedulaVendedor}</p>
                <p className="text-gray-700 mb-1"><strong>Cédula Comprador:</strong> {transactionDetails.cedulaComprador}</p>
                <p className="text-gray-700 mb-4"><strong>Hash Contrato:</strong> <span className="font-mono break-all text-sm">{transactionDetails.hashContrato}</span></p>
                <p className="text-gray-700 mb-4">
                  <strong>Hash de la Transacción:</strong> <span className="font-mono break-all text-sm">{transactionDetails.hash}</span>
                </p>
              </>
            )}

            
            {transactionDetails && !transactionDetails.hash && (
              <p className="text-gray-700 mb-4">
                {transactionDetails.message}
              </p>
            )}

            <Link
              to="/dashboard/organismo"
              className="mt-6 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500"
            >
              Regresar al Dashboard Organismo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex-grow">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Completar Registro de Traspaso</h1>

        <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto border border-gray-200">
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
          {successMessage && <p className="text-green-600 text-sm mb-4">{successMessage}</p>}

          <p className="text-gray-700 mb-4">
            Revisa los detalles de la solicitud y confirma el traspaso en la blockchain.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border p-4 rounded-md bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Detalles de la Solicitud</h3>
              <p><strong className="font-medium">ID Solicitud:</strong> {formData.requestId}</p>
              <p><strong className="font-medium">VIN:</strong> {formData.vin}</p>
              <p><strong className="font-medium">Placa:</strong> {formData.placa}</p>
              <p><strong className="font-medium">Cédula del Nuevo Propietario:</strong> {formData.newOwnerCedula}</p>
              <p><strong className="font-medium">Hash del Contrato:</strong> <span className="break-all">{formData.documentHash}</span></p>
            </div>

            <div className="flex items-center mt-4">
              <input
                id="documentacionVerificada"
                name="documentacionVerificada"
                type="checkbox"
                checked={formData.documentacionVerificada}
                onChange={handleChange}
                required
                className="h-4 w-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded"
              />
              <label htmlFor="documentacionVerificada" className="ml-2 block text-sm font-medium text-gray-900">
                He verificado la documentación y la identidad presencialmente
              </label>
            </div>

            <h3 className="text-lg font-semibold text-gray-800 pt-4">Estado del Vehículo al Traspaso</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center">
                <input
                  id="soatVigente"
                  name="soatVigente"
                  type="checkbox"
                  checked={formData.soatVigente}
                  onChange={handleChange}
                  className="h-4 w-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded"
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
                  className="h-4 w-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded"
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
                  className="h-4 w-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded"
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
                  className="h-4 w-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded"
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
                  className="h-4 w-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded"
                />
                <label htmlFor="multasPendientes" className="ml-2 block text-sm text-gray-900">Multas Pendientes</label>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between gap-4 mt-6">
              <button
                type="submit"
                className="w-full sm:w-1/2 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                disabled={loading}
              >
                {loading ? 'Confirmando...' : 'Aprobar y Registrar Traspaso'}
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="w-full sm:w-1/2 flex justify-center py-3 px-4 border border-red-600 rounded-md shadow-sm text-base font-medium text-red-600 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                disabled={loading}
              >
                {loading ? 'Rechazando...' : 'Rechazar Solicitud'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompleteTransferPage;