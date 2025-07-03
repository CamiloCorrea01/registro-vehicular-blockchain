import React from 'react';
import Header from '../../components/common/Header';
import { Link } from 'react-router-dom';

const OrganismoDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Dashboard de Organismo de Tránsito</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Gestión de Vehículos</h2>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/vehicles/initial-registration"
                  className="block p-3 bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition-colors"
                >
                  Registrar Vehículo Nuevo
                </Link>
              </li>
              <li>
                <Link
                  to="/organismo-transito/pending-transfers"
                  className="block p-3 bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition-colors"
                >
                  Gestionar Solicitudes de Traspaso Pendientes
                </Link>
              </li>
              {/* Puedes añadir más enlaces para otras gestiones del organismo */}
            </ul>
          </div>

          {/* Aquí podrías añadir un resumen rápido de estadísticas o alertas */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Información Rápida</h2>
            <p className="text-gray-600">
              Bienvenido al panel de control. Desde aquí puedes realizar las operaciones clave
              relacionadas con el registro y traspaso de vehículos.
            </p>
            {/* Aquí se podrían cargar datos rápidos de solicitudes pendientes, etc. */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganismoDashboard;