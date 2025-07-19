import React, { useEffect, useState, useCallback } from 'react';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService'; 
import { useNavigate } from 'react-router-dom';

const PendingTransfersPage = () => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchPendingRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let data = await vehicleService.getPendingTransfers();

      data.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

      const enrichedDataPromises = data.map(async (request) => {
        if (!request.placa && request.vehicleVIN) {
          try {
            const vehicleDetails = await vehicleService.getVehicleDetailsByVin(request.vehicleVIN);
            return { ...request, placa: vehicleDetails.placa || null };
          } catch (placaErr) {
            console.warn(`No se pudo obtener la placa para VIN ${request.vehicleVIN}:`, placaErr);
            return { ...request, placa: null };
          }
        }
        return request; 
      });

      const enrichedPendingRequests = await Promise.all(enrichedDataPromises);
      setPendingRequests(enrichedPendingRequests);

    } catch (err) {
      console.error('Error fetching pending requests:', err);
      setError(err.message || 'No se pudieron cargar las solicitudes de traspaso pendientes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingRequests();
  }, [fetchPendingRequests]); 
  const handleProcessTransfer = (request) => {
    navigate('/vehicles/complete-transfer', { state: { requestData: request } });
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex-grow">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Solicitudes de Traspaso Pendientes
        </h1>

        {loading && <p className="text-center text-gray-600">Cargando solicitudes...</p>}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative text-center mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {!loading && pendingRequests.length === 0 && !error && (
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 text-center text-gray-600">
            <p>No hay solicitudes de traspaso pendientes en este momento.</p>
          </div>
        )}

        {!loading && pendingRequests.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingRequests.map((request, index) => (
              <div key={request._id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex flex-col">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 flex items-center justify-center bg-violet-600 text-white font-bold rounded-full mr-3 shadow-md">
                    {index + 1}
                  </div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Solicitud de Traspaso
                  </h2>
                </div>
                
                <div className="space-y-3 text-gray-700 text-base flex-grow">
                  <p><span className="font-semibold">VIN:</span> {request.vehicleVIN || <span className="text-red-500">No disponible</span>}</p>
                  <p><span className="font-semibold">Placa:</span>
                    {request.placa === undefined 
                      ? <span className="text-gray-500 italic">Cargando Placa...</span>
                      : request.placa === null 
                        ? <span className="text-orange-600">No disponible (¡Verificar API de consulta!)</span>
                        : request.placa 
                    }
                  </p>
                  <p><span className="font-semibold">Cédula Vendedor:</span> {request.requesterCedula || <span className="text-red-500">No disponible</span>}</p>
                  <p><span className="font-semibold">Cédula Comprador:</span> {request.newOwnerCedula || <span className="text-red-500">No disponible</span>}</p>
                  <p className="break-words"><span className="font-semibold">Hash Contrato:</span> <span className="text-sm font-mono break-all">{request.documentHash || <span className="text-red-500">No disponible</span>}</span></p>
                  <p className="text-sm text-gray-500 mt-2">Iniciada el: {new Date(request.createdAt).toLocaleString()}</p>
                  <p className="mt-3 text-lg"><span className="font-semibold">Estado:</span> <span className={`font-bold ${request.status === 'PENDING_ORG_TRANSITO_APPROVAL' ? 'text-yellow-700' : 'text-gray-600'}`}>{request.status}</span></p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end">
                  <button
                    onClick={() => handleProcessTransfer(request)}
                    className="px-6 py-3 bg-violet-600 text-white font-semibold rounded-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
                  >
                    Procesar Traspaso
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PendingTransfersPage;