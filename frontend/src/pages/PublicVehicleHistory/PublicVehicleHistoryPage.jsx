// src/pages/public/PublicVehicleHistoryPage.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import vehicleService from '../../services/vehicleService';
import Header from '../../components/common/Header';

/**
 * Normaliza un timestamp heterogéneo (segundos/ms/µs/ns/ISO) a milisegundos.
 * Devuelve siempre un número (ms desde epoch). Si no puede, devuelve NaN.
 */
function toEpochMs(input) {
  if (input == null) return NaN;

  if (input instanceof Date) return input.getTime();

  if (typeof input === 'string') {
    const num = Number(input);
    if (!Number.isNaN(num)) return toEpochMs(num);
    const parsed = Date.parse(input);
    return Number.isNaN(parsed) ? NaN : parsed;
  }

  if (typeof input === 'bigint') {
    const n = Number(input);
    return toEpochMs(n);
  }

  if (typeof input === 'number') {
    const abs = Math.abs(input);
    if (abs < 1e12) return Math.trunc(input * 1000); // s -> ms
    if (abs < 1e14) return Math.trunc(input);        // ms
    if (abs < 1e17) return Math.trunc(input / 1e3);  // µs -> ms
    return Math.trunc(input / 1e6);                  // ns -> ms
  }

  return NaN;
}

/** Devuelve un objeto Date válido o null si no se pudo convertir */
function safeDate(input) {
  const ms = toEpochMs(input);
  if (Number.isNaN(ms)) return null;
  const d = new Date(ms);
  return isNaN(d.getTime()) ? null : d;
}

const PublicVehicleHistoryPage = () => {
  const { identifier: routeIdentifier } = useParams();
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
      const identifierToSend = searchIdentifier.toUpperCase();
      const history = await vehicleService.getVehicleHistory(identifierToSend);
      setVehicleHistory(history);

      if (identifierToSend !== (routeIdentifier ? routeIdentifier.toUpperCase() : '')) {
        navigate(`/vehicle-history/${identifierToSend}`, { replace: true });
      }
    } catch (err) {
      console.error('Error fetching vehicle history:', err);
      setError(err.message || 'No se pudo obtener el historial del vehículo. Verifica la placa/VIN.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (routeIdentifier) {
      setSearchIdentifier(routeIdentifier);

      const fetchData = async () => {
        setLoading(true);
        setError('');
        setVehicleHistory(null);
        try {
          const identifierToSend = routeIdentifier.toUpperCase();
          const history = await vehicleService.getVehicleHistory(identifierToSend);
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

  // Agrupar por año usando conversión robusta
  const { groupedHistory, sortedYears } = useMemo(() => {
    if (!vehicleHistory?.historial?.length) {
      return { groupedHistory: null, sortedYears: [] };
    }

    const grouped = vehicleHistory.historial.reduce((acc, event) => {
      const d = safeDate(event.fechaEvento);
      const yearKey = d ? String(d.getFullYear()) : 'Desconocido';
      if (!acc[yearKey]) acc[yearKey] = [];
      acc[yearKey].push(event);
      return acc;
    }, {});

    const years = Object.keys(grouped).sort((a, b) => {
      if (a === 'Desconocido') return 1;
      if (b === 'Desconocido') return -1;
      return Number(b) - Number(a);
    });

    return { groupedHistory: grouped, sortedYears: years };
  }, [vehicleHistory]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 flex-grow">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Consulta de Trazabilidad Pública de un Vehículo
        </h1>

        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Ingresa Placa o VIN"
              className="flex-grow p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500"
              value={searchIdentifier}
              onChange={(e) => setSearchIdentifier(e.target.value)}
            />
            <button
              type="submit"
              className="px-6 py-3 bg-violet-600 text-white font-semibold rounded-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
              disabled={loading}
            >
              {loading ? 'Buscando...' : 'Buscar Historial'}
            </button>
          </form>
          {error && <p className="text-red-600 text-center mt-4">{error}</p>}
        </div>

        {vehicleHistory && (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="lg:w-2/5 bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Detalles del Vehículo</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-gray-700 text-base">
                <p><span className="font-semibold">VIN:</span> {vehicleHistory.vin}</p>
                <p><span className="font-semibold">Placa:</span> {vehicleHistory.placa}</p>
                <p><span className="font-semibold">Marca:</span> {vehicleHistory.marca}</p>
                <p><span className="font-semibold">Modelo:</span> {vehicleHistory.modelo}</p>
                <p><span className="font-semibold">Color:</span> {vehicleHistory.color}</p>
              </div>
            </div>

            <div className="lg:w-3/5 bg-white p-4 rounded-lg shadow-md border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Historial del Vehículo</h2>
              {vehicleHistory.historial.length === 0 ? (
                <p className="text-center text-gray-600">No hay eventos registrados para este vehículo.</p>
              ) : (
                <div className="relative pl-6 md:pl-10 border-l-4 border-violet-200">
                  {sortedYears.map((year) => (
                    <div key={year} className="relative mb-12">
                      <div className="absolute -left-[0.875rem] top-3 w-4 h-4 bg-violet-600 rounded-full z-10 border-2 border-white"></div>
                      <div className="absolute -left-[0.5rem] top-6 h-full w-px bg-violet-400"></div>
                      <div className="flex items-start mt-1 ml-4 sm:ml-6 relative">
                        <div className="relative flex items-center min-w-[80px]">
                          <div className="bg-violet-600 text-white px-4 py-1 rounded-full text-lg font-semibold shadow-md whitespace-nowrap z-10">
                            {year}
                          </div>
                          <div className="absolute right-full top-1/2 w-4 h-0.5 bg-violet-400 transform -translate-y-1/2"></div>
                        </div>

                        <div className="ml-4 flex flex-col gap-6">
                          {groupedHistory[year]
                            .sort((a, b) => {
                              const da = safeDate(a.fechaEvento);
                              const db = safeDate(b.fechaEvento);
                              const ta = da ? da.getTime() : 0;
                              const tb = db ? db.getTime() : 0;
                              return tb - ta;
                            })
                            .map((event, eventIndex) => {
                              const eventDate = safeDate(event.fechaEvento);
                              const eventTypeDisplay = event.tipoEvento.replace(/_/g, ' ');
                              const eventYear = eventDate ? eventDate.getFullYear() : '—';

                              return (
                                <div
                                  key={`${year}-${eventIndex}`}
                                  className="bg-white border border-gray-200 rounded-lg shadow-md p-4 w-full"
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-xl font-semibold text-gray-800">
                                      <span className="bg-violet-100 text-violet-800 px-3 py-1 rounded-full text-sm font-semibold inline-block">
                                        {eventTypeDisplay}
                                      </span>
                                    </h3>
                                    {/* NUEVO: año del evento en la tarjeta */}
                                    <span className="ml-3 bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                                      {eventYear}
                                    </span>
                                  </div>

                                  <p className="text-sm text-gray-500 mb-2">
                                    Fecha:{' '}
                                    {eventDate ? eventDate.toLocaleString() : 'Fecha inválida'}
                                  </p>

                                  <div className="grid grid-cols-1 gap-y-2 text-sm text-gray-700">
                                    <p className="break-words">
                                      <span className="font-medium">Propietario (Hash):</span> {event.propietarioHash}
                                    </p>
                                    <p className="break-words">
                                      <span className="font-medium">Responsable Registro (Hash):</span> {event.responsableRegistroHash}
                                    </p>
                                    {event.hashDocumento && (
                                      <p className="break-words">
                                        <span className="font-medium">Hash Documento:</span> {event.hashDocumento}
                                      </p>
                                    )}
                                    <p className={event.soatVigenteAlEvento ? 'text-green-600' : 'text-red-600'}>
                                      <span className="font-medium">SOAT:</span> {event.soatVigenteAlEvento ? 'Vigente' : 'No Vigente'}
                                    </p>
                                    <p className={event.tecnomecanicaVigenteAlEvento ? 'text-green-600' : 'text-red-600'}>
                                      <span className="font-medium">Tecnomecánica:</span> {event.tecnomecanicaVigenteAlEvento ? 'Vigente' : 'No Vigente'}
                                    </p>
                                    <p className={event.impuestosAlDiaAlEvento ? 'text-green-600' : 'text-red-600'}>
                                      <span className="font-medium">Impuestos:</span> {event.impuestosAlDiaAlEvento ? 'Al Día' : 'Pendientes'}
                                    </p>
                                    <p className={event.prendasAlDiaAlEvento ? 'text-green-600' : 'text-red-600'}>
                                      <span className="font-medium">Prendas:</span> {event.prendasAlDiaAlEvento ? 'Al Día' : 'Pendientes'}
                                    </p>
                                    <p className={!event.multasPendientesAlEvento ? 'text-green-600' : 'text-red-600'}>
                                      <span className="font-medium">Multas:</span> {event.multasPendientesAlEvento ? 'Pendientes' : 'Al Día'}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicVehicleHistoryPage;
