import React, { useEffect, useState } from 'react';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService';
import { Link } from 'react-router-dom';
import { CarIcon, BikeIcon } from 'lucide-react';

const getRandomTipo = () => (Math.random() > 0.5 ? 'Vehiculo' : 'Motocicleta');

const UserDashboard = () => {
  const [myVehicles, setMyVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyVehicles = async () => {
      try {
        const data = await vehicleService.getMyVehicles();
        const enrichedVehicles = data.map((v) => ({ ...v, tipo: getRandomTipo() }));
        setMyVehicles(enrichedVehicles);
      } catch (err) {
        console.error('Error fetching user vehicles:', err);
        setError(err.message || 'No se pudieron cargar tus vehículos.');
      } finally {
        setLoading(false);
      }
    };
    fetchMyVehicles();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Mi Dashboard de Propietario</h1>

        {loading && <p className="text-center text-gray-600">Cargando tus vehículos...</p>}
        {error && <p className="text-red-600 text-center">{error}</p>}

        {!loading && myVehicles.length === 0 && !error && (
          <p className="text-center text-gray-600">No tienes vehículos registrados a tu nombre.</p>
        )}

        {!loading && myVehicles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myVehicles.map((vehicle) => (
              <div key={vehicle.vin} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 relative">
                <div className="absolute top-4 right-4 text-violet-600">
                  {vehicle.tipo === 'Vehiculo' ? <CarIcon className="w-24 h-24" /> : <BikeIcon className="w-24 h-24" />}
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">{vehicle.marca} {vehicle.modelo}</h2>
                <div className="text-gray-700 space-y-2 text-base">
                  <p><span className="font-semibold">Placa:</span> {vehicle.placa}</p>
                  <p><span className="font-semibold">VIN:</span> {vehicle.vin}</p>
                  <p><span className="font-semibold">Color:</span> {vehicle.color}</p>
                  <p><span className="font-semibold">Clase:</span> {vehicle.tipo}</p>
                </div>
                <div className="mt-6">
                  {vehicle.isTransferPending ? (
                    <p className="text-blue-600 font-bold text-center py-2 px-4 rounded-lg bg-blue-50">
                      En proceso de traspaso
                    </p>
                  ) : (
                    <Link
                      to={`/vehicles/transfer-request?vin=${vehicle.vin}&placa=${vehicle.placa}`}
                      className="inline-block w-full bg-violet-600 text-white text-center px-4 py-2 rounded-lg hover:bg-violet-700 text-sm font-semibold"
                    >
                      Solicitar Traspaso
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
