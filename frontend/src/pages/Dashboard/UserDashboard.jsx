import React, { useEffect, useState } from 'react';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService';
import { Link } from 'react-router-dom';

const UserDashboard = () => {
  const [myVehicles, setMyVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyVehicles = async () => {
      try {
        const data = await vehicleService.getMyVehicles();
        setMyVehicles(data);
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
              <div key={vehicle.VIN} className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-gray-800 mb-2">{vehicle.Marca} {vehicle.Modelo}</h2>
                <p><strong>Placa:</strong> {vehicle.Placa}</p>
                <p><strong>VIN:</strong> {vehicle.VIN}</p>
                <p><strong>Color:</strong> {vehicle.Color}</p>
                <div className="mt-4">
                  {/* Aquí puedes añadir lógica para deshabilitar si ya hay una solicitud de traspaso en curso */}
                  <Link
                    to={`/vehicles/transfer-request?vin=${vehicle.VIN}&placa=${vehicle.Placa}`}
                    className="inline-block bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 text-sm"
                  >
                    Solicitar Traspaso
                  </Link>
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