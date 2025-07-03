import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import vehicleService from '../../services/vehicleService';
import Header from '../../components/common/Header'; // Lo crearemos más adelante

const PublicVehicleHistoryPage = () => {
  const { identifier: routeIdentifier } = useParams(); // Para si viene un identificador en la URL
  const navigate = useNavigate();

  const [searchIdentifier, setSearchIdentifier] = useState(routeIdentifier || '');
  const [vehicleHistory, setVehicleHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchIdentifier) {
      setError('Por favor, ingresa una Placa o un VIN.');
      return;
    }

    setLoading(true);
    setError('');
    setVehicleHistory(null);

    try {
      const history = await vehicleService.getVehicleHistory(searchIdentifier);
      setVehicleHistory(history);
      // Actualiza la URL para reflejar la búsqueda si no vino en la ruta
      if (searchIdentifier !== routeIdentifier) {
        navigate(`/vehicle-history/${searchIdentifier}`, { replace: true });
      }
    } catch (err) {
      console.error('Error fetching vehicle history:', err);
      setError(err.message || 'No se pudo obtener el historial del vehículo. Verifica la placa/VIN.');
    } finally {
      setLoading(false);
    }
  };

  // Efecto para cargar historial si el identificador está en la URL al cargar la página
  React.useEffect(() => {
    if (routeIdentifier) {
      setSearchIdentifier(routeIdentifier);
      // Simulamos el submit del formulario para cargar los datos
      const fetchData = async () => {
        setLoading(true);
        setError('');
        setVehicleHistory(null);
        try {
          const history = await vehicleService.getVehicleHistory(routeIdentifier);
          setVehicleHistory(history);
        } catch (err) {
          console.error('Error fetching vehicle history from URL param:', err);
          setError(err.message || 'No se pudo cargar el historial del vehículo desde la URL.');
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [routeIdentifier]);


  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Consulta de Trazabilidad Pública de un Vehículo</h1>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Ingresa Placa o VIN"
              className="flex-grow p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={searchIdentifier}
              onChange={(e) => setSearchIdentifier(e.target.value)}
            />
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              disabled={loading}
            >
              {loading ? 'Buscando...' : 'Buscar Historial'}
            </button>
          </form>
          {error && <p className="text-red-600 text-center mt-4">{error}</p>}
        </div>

        {vehicleHistory && (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Detalles del Vehículo</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <p><strong>VIN:</strong> {vehicleHistory.VIN}</p>
              <p><strong>Placa:</strong> {vehicleHistory.Placa}</p>
              <p><strong>Marca:</strong> {vehicleHistory.Marca}</p>
              <p><strong>Modelo:</strong> {vehicleHistory.Modelo}</p>
              <p><strong>Color:</strong> {vehicleHistory.Color}</p>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-4">Historial de Eventos</h2>
            {vehicleHistory.historial.length === 0 ? (
              <p>No hay eventos registrados para este vehículo.</p>
            ) : (
              <div className="space-y-6">
                {vehicleHistory.historial
                  .sort((a, b) => new Date(b.fechaEvento) - new Date(a.fechaEvento)) // Ordenar por fecha descendente
                  .map((event, index) => (
                  <div key={index} className="border-b pb-4 last:border-b-0">
                    <h3 className="text-xl font-semibold text-indigo-700">{event.tipoEvento.replace(/_/g, ' ')}</h3>
                    <p className="text-sm text-gray-500">Fecha del Evento: {new Date(event.fechaEvento).toLocaleString()}</p>
                    <p><strong>Propietario (Hash):</strong> {event.propietarioHash}</p>
                    <p><strong>Responsable Registro (Hash):</strong> {event.responsableRegistroHash}</p>
                    {event.hashDocumento && <p><strong>Hash Documento:</strong> {event.hashDocumento}</p>}
                    <div className="mt-2 text-sm">
                      <p className={event.soatVigenteAlEvento ? 'text-green-600' : 'text-red-600'}>
                        SOAT al Evento: {event.soatVigenteAlEvento ? 'Vigente' : 'No Vigente'}
                      </p>
                      <p className={event.tecnomecanicaVigenteAlEvento ? 'text-green-600' : 'text-red-600'}>
                        Tecnomecánica al Evento: {event.tecnomecanicaVigenteAlEvento ? 'Vigente' : 'No Vigente'}
                      </p>
                      <p className={event.impuestosAlDiaAlEvento ? 'text-green-600' : 'text-red-600'}>
                        Impuestos al Evento: {event.impuestosAlDiaAlEvento ? 'Al Día' : 'Pendientes'}
                      </p>
                      <p className={event.prendasAlDiaAlEvento ? 'text-green-600' : 'text-red-600'}>
                        Prendas al Evento: {event.prendasAlDiaAlEvento ? 'Al Día' : 'Pendientes'}
                      </p>
                      <p className={!event.multasPendientesAlEvento ? 'text-green-600' : 'text-red-600'}>
                        Multas al Evento: {event.multasPendientesAlEvento ? 'Pendientes' : 'Al Día'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicVehicleHistoryPage;