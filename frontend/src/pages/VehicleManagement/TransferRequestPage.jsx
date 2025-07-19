import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService';
import { useAuth } from '../../context/AuthContext'; 

const TransferRequestPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const vinFromUrl = queryParams.get('vin') || '';
  const placaFromUrl = queryParams.get('placa') || '';

  const { user, hasRole } = useAuth(); 

  const [vin, setVin] = useState(vinFromUrl);
  const [placa, setPlaca] = useState(placaFromUrl);
  const [buyerCedula, setBuyerCedula] = useState('');
  const [contractHash, setContractHash] = useState('');
  const [soatChecked, setSoatChecked] = useState(false);
  const [tecnomecanicaChecked, setTecnomecanicaChecked] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [transferInitiated, setTransferInitiated] = useState(false);

  useEffect(() => {
    if (vinFromUrl !== vin) {
      setVin(vinFromUrl);
    }
    if (placaFromUrl !== placa) {
      setPlaca(placaFromUrl);
    }
  }, [vinFromUrl, placaFromUrl, vin, placa]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!vin.trim() || !placa.trim() || !buyerCedula.trim() || !contractHash.trim()) {
      setError('Todos los campos son obligatorios.');
      setLoading(false);
      return;
    }

    if (!soatChecked || !tecnomecanicaChecked) {
      setError('Debes confirmar que el SOAT y la Tecnomecánica han sido consultados.');
      setLoading(false);
      return;
    }

    try {
      const response = await vehicleService.requestTransfer({
        vehicleVIN: vin,
        newOwnerCedula: buyerCedula,
        documentHash: contractHash,
        placa: placa,
        soatConsultado: soatChecked,
        tecnomecanicaConsultada: tecnomecanicaChecked,
      });
      setSuccess(response.message || 'Solicitud de traspaso iniciada con éxito. Un Organismo de Tránsito la revisará.');
      setTransferInitiated(true);
      setBuyerCedula('');
      setContractHash('');
      setSoatChecked(false);
      setTecnomecanicaChecked(false);
    } catch (err) {
      console.error('Error requesting transfer:', err);
      setError(err.response?.data?.message || err.message || 'Error al iniciar la solicitud de traspaso. Verifica los datos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchInitialDocumentHash = async () => {
      if (vinFromUrl) {
        try {
          const vehicleInfo = await vehicleService.getVehicleHistory(vinFromUrl);
          if (vehicleInfo && vehicleInfo.historial && vehicleInfo.historial.length > 0) {
            const initialRegistrationEvent = vehicleInfo.historial.find(
              event => event.tipoEvento === 'INSCRIPCION_INICIAL'
            );
            if (initialRegistrationEvent && initialRegistrationEvent.hashDocumento) {
              setContractHash(initialRegistrationEvent.hashDocumento);
            } else {
              setError('No se encontró el hash del documento de inscripción inicial. Asegúrate de que el vehículo tiene un registro inicial.');
            }
          } else {
            setError('No se pudo obtener la información del historial del vehículo. Asegúrate de que el vehículo existe.');
          }
        } catch (err) {
          console.error('Error fetching initial document hash:', err);
          setError('Error al cargar la información del vehículo para el traspaso.');
        }
      }
    };
    fetchInitialDocumentHash();
  }, [vinFromUrl]);

  const handleGoBackToDashboard = () => {
    if (hasRole('usuario')) {
      navigate('/dashboard/user');
    } else if (hasRole('organismo_transito')) {
      navigate('/dashboard/organismo');
    } else {
      navigate('/'); 
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex-grow">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Solicitar Traspaso de Vehículo</h1>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 max-w-xl mx-auto">
          {transferInitiated ? (
            <div className="text-center py-10">
              <p className="text-xl text-green-600 font-semibold mb-4">
                Solicitud de traspaso iniciada exitosamente.
              </p>
              <p className="text-gray-700 text-lg mb-6">
                Pendiente de aprobación por el Organismo de Tránsito.
              </p>
              <button
                onClick={handleGoBackToDashboard}
                className="px-6 py-3 bg-violet-600 text-white rounded-md shadow-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 text-lg font-semibold"
              >
                Regresar al Dashboard
              </button>
            </div>
          ) : (
            <>
              <p className="text-gray-700 mb-6 text-center">
                Inicia aquí el proceso de traspaso de tu vehículo. Asegúrate de tener toda la documentación en regla.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="vin" className="block text-sm font-medium text-gray-700 mb-1">VIN del Vehículo</label>
                  <input
                    type="text"
                    name="vin"
                    id="vin"
                    value={vin}
                    onChange={(e) => setVin(e.target.value)}
                    readOnly
                    required
                    className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-gray-50 text-gray-700"
                  />
                </div>
                <div>
                  <label htmlFor="placa" className="block text-sm font-medium text-gray-700 mb-1">Placa del Vehículo</label>
                  <input
                    type="text"
                    name="placa"
                    id="placa"
                    value={placa}
                    onChange={(e) => setPlaca(e.target.value)}
                    readOnly
                    required
                    className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-gray-50 text-gray-700"
                  />
                </div>
                <div>
                  <label htmlFor="buyerCedula" className="block text-sm font-medium text-gray-700 mb-1">Cédula del Comprador</label>
                  <input
                    type="text"
                    name="buyerCedula"
                    id="buyerCedula"
                    value={buyerCedula}
                    onChange={(e) => setBuyerCedula(e.target.value)}
                    required
                    placeholder="Ingresa la cédula del comprador"
                    className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500 text-gray-700"
                  />
                </div>
                <div>
                  <label htmlFor="contractHash" className="block text-sm font-medium text-gray-700 mb-1">Hash del Documento de Inscripción Inicial</label>
                  <input
                    type="text"
                    name="contractHash"
                    id="contractHash"
                    value={contractHash}
                    readOnly
                    required
                    className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-gray-50 text-gray-700"
                  />
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="block text-base font-semibold text-gray-800 mb-3">Verificaciones Obligatorias:</p>
                  <div className="flex items-center mb-3">
                    <input
                      id="soat-check"
                      name="soat-check"
                      type="checkbox"
                      checked={soatChecked}
                      onChange={(e) => setSoatChecked(e.target.checked)}
                      className="h-5 w-5 text-violet-600 border-gray-300 rounded focus:ring-violet-500"
                    />
                    <label htmlFor="soat-check" className="ml-3 block text-base text-gray-700">
                      He consultado el estado del <strong className="font-semibold">SOAT</strong> y está <strong className="text-green-600 font-semibold">Vigente</strong>.
                    </label>
                  </div>
                  <div className="flex items-center mb-3">
                    <input
                      id="tecnomecanica-check"
                      name="tecnomecanica-check"
                      type="checkbox"
                      checked={tecnomecanicaChecked}
                      onChange={(e) => setTecnomecanicaChecked(e.target.checked)}
                      className="h-5 w-5 text-violet-600 border-gray-300 rounded focus:ring-violet-500"
                    />
                    <label htmlFor="tecnomecanica-check" className="ml-3 block text-base text-gray-700">
                      He consultado el estado de la <strong className="font-semibold">Tecnomecánica</strong> y está <strong className="text-green-600 font-semibold">Vigente</strong>.
                    </label>
                  </div>
                </div>

                {error && <p className="text-red-600 text-sm text-center mt-4">{error}</p>}
                {success && <p className="text-green-600 text-sm text-center mt-4">{success}</p>}

                <button
                  type="submit"
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-semibold text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500"
                  disabled={loading}
                >
                  {loading ? 'Enviando Solicitud...' : 'Enviar Solicitud de Traspaso'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransferRequestPage;