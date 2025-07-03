import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user, logout, isAuthenticated, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-indigo-600 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">
          Registro Vehicular dApp
        </Link>
        <nav>
          <ul className="flex space-x-4">
            <li>
              <Link to="/vehicle-history" className="hover:text-indigo-200">
                Consulta Pública
              </Link>
            </li>
            {isAuthenticated ? (
              <>
                {hasRole('usuario') && (
                  <li>
                    <Link to="/dashboard/user" className="hover:text-indigo-200">
                      Mi Dashboard
                    </Link>
                  </li>
                )}
                {hasRole('organismo_transito') && (
                  <li>
                    <Link to="/dashboard/organismo" className="hover:text-indigo-200">
                      Dashboard Organismo
                    </Link>
                  </li>
                )}
                <li>
                  <button onClick={handleLogout} className="hover:text-indigo-200">
                    Cerrar Sesión
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="hover:text-indigo-200">
                    Iniciar Sesión
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-indigo-200">
                    Registrarse
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;