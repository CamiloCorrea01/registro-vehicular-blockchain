import React, { useEffect, useState } from 'react';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService';
import { useNavigate } from 'react-router-dom';

const PendingTransfersPage = () => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchPendingRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await vehicleService.getPendingTransfers();
      setPendingRequests(data);
    } catch (err) {
      console.error('Error fetching pending requests:', err);
      setError(err.message || 'No se pudieron cargar las solicitudes de traspaso pendientes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const handleProcessTransfer = (request) => {
    // Redirige a la página para completar el traspaso, pasando los datos de la solicitud
    navigate('/vehicles/complete-transfer', { state: { requestData: request } });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Solicitudes de Traspaso Pendientes</h1>

        {loading && <p className="text-center text-gray-600">Cargando solicitudes...</p>}
        {error && <p className="text-red-600 text-center">{error}</p>}

        {!loading && pendingRequests.length === 0 && !error && (
          <p className="text-center text-gray-600">No hay solicitudes de traspaso pendientes en este momento.</p>
        )}

        {!loading && pendingRequests.length > 0 && (
          <div className="grid grid-cols-1 gap-6">
            {pendingRequests.map((request) => (
              <div key={request._id} className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-gray-800 mb-2">Solicitud #{request._id.substring(0, 8)}...</h2>
                <p><strong>VIN:</strong> {request.vin}</p>
                <p><strong>Placa:</strong> {request.placa}</p>
                <p><strong>Cédula Vendedor:</strong> {request.sellerCedula}</p>
                <p><strong>Cédula Comprador:</strong> {request.buyerCedula}</p>
                <p><strong>Hash Contrato:</strong> {request.contractHash}</p>
                <p className="text-sm text-gray-500">Iniciada el: {new Date(request.createdAt).toLocaleString()}</p>
                <p className="mt-2">Estado: <span className="font-bold text-yellow-600">{request.status}</span></p>

                <div className="mt-4">
                  <button
                    onClick={() => handleProcessTransfer(request)}
                    className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm mr-2"
                  >
                    Procesar Traspaso
                  </button>
                  {/* Podrías añadir botones para rechazar o ver detalles completos */}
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