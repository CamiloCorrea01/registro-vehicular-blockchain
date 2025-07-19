import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import PublicVehicleHistoryPage from './pages/PublicVehicleHistory/PublicVehicleHistoryPage';
import NotFoundPage from './pages/Auth/NotFoundPage';
import UserDashboard from './pages/Dashboard/UserDashboard';
import OrganismoDashboard from './pages/Dashboard/OrganismoDashboard';
import InitialRegistrationPage from './pages/VehicleManagement/InitialRegistrationPage';
import TransferRequestPage from './pages/VehicleManagement/TransferRequestPage';
import PendingTransfersPage from './pages/VehicleManagement/PendingTransfersPage';
import CompleteTransferPage from './pages/VehicleManagement/CompleteTransferPage';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Footer from './components/common/Footer'; 

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-gray-100 font-sans antialiased">
          <div className="flex-grow">
            <Routes>
              {/* Rutas publicas */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/vehicle-history/:identifier?" element={<PublicVehicleHistoryPage />} />

              {/* Rutas Ususaio */}
              <Route element={<ProtectedRoute allowedRoles={['usuario']} />}>
                <Route path="/dashboard/user" element={<UserDashboard />} />
                <Route path="/vehicles/transfer-request" element={<TransferRequestPage />} />
              </Route>

              {/* Rutas Tránsito */}
              <Route element={<ProtectedRoute allowedRoles={['organismo_transito']} />}>
                <Route path="/dashboard/organismo" element={<OrganismoDashboard />} />
                <Route path="/vehicles/initial-registration" element={<InitialRegistrationPage />} />
                <Route path="/organismo-transito/pending-transfers" element={<PendingTransfersPage />} />
                <Route path="/vehicles/complete-transfer" element={<CompleteTransferPage />} />
              </Route>

              {/* Ruta raiz */}
              <Route path="/" element={<PublicVehicleHistoryPage />} />

              {/* Ruta not found */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
