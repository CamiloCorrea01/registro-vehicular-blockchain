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
    <div className="relative">
      {isAuthenticated && user?.username && (
        <div className="absolute top-2 right-1 z-20 bg-violet-100 text-violet-700 text-sm font-semibold px-1 py-1 rounded-full shadow">
          Hola, {user.username}
        </div>
      )}

      <header className="bg-violet-700 text-white shadow-md pt-6">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-2xl font-bold text-white hover:text-violet-300"
          >
            <img src="/Logo_Dapp.png" alt="Logo" className="h-8 w-8" />
            Registro Vehicular dApp
          </Link>

          <nav>
            <ul className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 text-sm font-medium">
              <li>
                <Link to="/vehicle-history" className="hover:text-violet-200">
                  Consulta Pública
                </Link>
              </li>
              {isAuthenticated && hasRole('usuario') && (
                <li>
                  <Link to="/dashboard/user" className="hover:text-violet-200">
                    Mi Dashboard
                  </Link>
                </li>
              )}
              {isAuthenticated && hasRole('organismo_transito') && (
                <li>
                  <Link to="/dashboard/organismo" className="hover:text-violet-200">
                    Dashboard Organismo
                  </Link>
                </li>
              )}
              {isAuthenticated && (
                <>
                  <li>
                    <Link to="/perfil" className="hover:text-violet-200">
                      Perfil
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="bg-violet-600 hover:bg-violet-800 px-3 py-1 rounded-md transition-colors"
                    >
                      Cerrar Sesión
                    </button>
                  </li>
                </>
              )}
              {!isAuthenticated && (
                <>
                  <li>
                    <Link to="/login" className="hover:text-violet-200">
                      Iniciar Sesión
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="hover:text-violet-200">
                      Registrarse
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </div>
      </header>
    </div>
  );
};

export default Header;
