import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService';

const TransferRequestPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const vinFromUrl = queryParams.get('vin') || '';
  const placaFromUrl = queryParams.get('placa') || '';

  const [vin, setVin] = useState(vinFromUrl);
  const [placa, setPlaca] = useState(placaFromUrl);
  const [buyerCedula, setBuyerCedula] = useState('');
  const [contractHash, setContractHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Sincronizar el estado interno si el VIN o la Placa cambian en la URL
  useEffect(() => {
    setVin(vinFromUrl);
    setPlaca(placaFromUrl);
  }, [vinFromUrl, placaFromUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!vin || !placa || !buyerCedula || !contractHash) {
      setError('Todos los campos son obligatorios.');
      setLoading(false);
      return;
    }

    try {
      const response = await vehicleService.requestTransfer({
        vin,
        placa,
        buyerCedula,
        contractHash,
      });
      setSuccess(response.message || 'Solicitud de traspaso iniciada con éxito. Un Organismo de Tránsito la revisará.');
      // Opcional: Limpiar el formulario
      setBuyerCedula('');
      setContractHash('');
    } catch (err) {
      console.error('Error requesting transfer:', err);
      setError(err || 'Error al iniciar la solicitud de traspaso. Verifica los datos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Solicitar Traspaso de Vehículo</h1>

        <div className="bg-white p-6 rounded-lg shadow-md max-w-xl mx-auto">
          <p className="text-gray-700 mb-4">
            Inicia aquí el proceso de traspaso de tu vehículo. Necesitarás el VIN y la placa del vehículo,
            la cédula del comprador (debe ser un usuario registrado) y el hash del contrato de compraventa.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="vin" className="block text-sm font-medium text-gray-700">VIN del Vehículo</label>
              <input
                type="text"
                name="vin"
                id="vin"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                readOnly={!!vinFromUrl} // Si viene de la URL, es solo lectura
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50"
              />
            </div>
            <div>
              <label htmlFor="placa" className="block text-sm font-medium text-gray-700">Placa del Vehículo</label>
              <input
                type="text"
                name="placa"
                id="placa"
                value={placa}
                onChange={(e) => setPlaca(e.target.value)}
                readOnly={!!placaFromUrl} // Si viene de la URL, es solo lectura
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50"
              />
            </div>
            <div>
              <label htmlFor="buyerCedula" className="block text-sm font-medium text-gray-700">Cédula del Comprador</label>
              <input
                type="text"
                name="buyerCedula"
                id="buyerCedula"
                value={buyerCedula}
                onChange={(e) => setBuyerCedula(e.target.value)}
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="contractHash" className="block text-sm font-medium text-gray-700">Hash del Contrato de Compraventa</label>
              <input
                type="text"
                name="contractHash"
                id="contractHash"
                value={contractHash}
                onChange={(e) => setContractHash(e.target.value)}
                required
                placeholder="Ej: 0xhashdelcontrato..."
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
            {success && <p className="text-green-600 text-sm mt-4">{success}</p>}

            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              disabled={loading}
            >
              {loading ? 'Enviando Solicitud...' : 'Enviar Solicitud de Traspaso'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TransferRequestPage;