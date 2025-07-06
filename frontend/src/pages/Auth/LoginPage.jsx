import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await login({ email, password });
      console.log('Login successful:', response);
      if (response.role === 'usuario') {
        navigate('/dashboard/user');
      } else if (response.role === 'organismo_transito') {
        navigate('/dashboard/organismo');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Error al iniciar sesión. Verifica tus credenciales.');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row w-full h-screen bg-gray-100"> 

      <div className="w-full lg:w-1/2 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border-2 border-gray-100 max-w-sm w-full shadow-lg"> 
          <form className="space-y-4" onSubmit={handleSubmit}> 
            <h1 className="text-3xl font-semibold text-gray-900 text-center mb-2"> 
              Gestiona tu Vehículo
            </h1>
            <p className="text-center text-gray-600 text-sm mb-6">Inicia sesión para acceder a tu panel.</p> 

            <div>
              <label htmlFor="email-address" className="block text-base font-medium text-gray-700"> 
                Correo Electrónico
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="w-full border-2 border-gray-200 rounded-lg p-2 mt-1 bg-transparent focus:border-violet-500 focus:ring-violet-500" 
                placeholder="Ingresa tu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-base font-medium text-gray-700"> 
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="w-full border-2 border-gray-200 rounded-lg p-2 mt-1 bg-transparent focus:border-violet-500 focus:ring-violet-500" 
                placeholder="Ingresa tu Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}

            <div className="text-center pt-2"> 
              <span className="font-medium text-sm text-gray-600">¿No tienes cuenta?{' '}</span> 
              <Link to="/register" className="font-medium text-sm text-violet-500 hover:text-violet-600"> 
                Regístrate aquí
              </Link>
            </div>

            <div className="flex flex-col gap-y-3"> 
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-violet-600 text-white text-base font-bold" 
              >
                Inicia Sesión
              </button>

              
              <button
                type="button"
                className="
                  flex items-center justify-center
                  px-4 py-2.5 
                  bg-white
                  border border-gray-300
                  rounded-lg 
                  shadow-sm
                  text-sm font-medium
                  text-gray-700
                  hover:bg-gray-50
                  focus:outline-none
                  focus:ring-2
                  focus:ring-offset-2
                  focus:ring-indigo-500
                  w-full
                  active:scale-[.98] active:duration-75 transition-all hover:scale-[1.01] ease-in-out
                "
              >
                {/* Google SVG Icon */}
                <svg className="w-4 h-4 mr-2" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"> {/* Ajustado a w-4 h-4 */}
                  <path d="M44.5 20H24v8.5h11.8c-.7 4.5-4.8 7.8-9.8 7.8-5.8 0-10.5-4.7-10.5-10.5S18.2 14 24 14c2.8 0 5.2 1.1 7 2.9l5.5-5.5C33.4 6.8 28.9 5 24 5 13.5 5 5 13.5 5 24s8.5 19 19 19c10.5 0 18.2-7.4 19-17z" fill="#4285F4"/>
                  <path d="M44.5 20H24v8.5h11.8c-.7 4.5-4.8 7.8-9.8 7.8-5.8 0-10.5-4.7-10.5-10.5S18.2 14 24 14c2.8 0 5.2 1.1 7 2.9l5.5-5.5C33.4 6.8 28.9 5 24 5 13.5 5 5 13.5 5 24s8.5 19 19 19c10.5 0 18.2-7.4 19-17z" fill="url(#paint0_linear)"/>
                  <path d="M5 24c0-1.6.3-3.2.9-4.7l5.3 4.1c-.2 1-.3 2-.3 3.1s.1 2.1.3 3.1l-5.3 4.1c-.6-1.5-.9-3.1-.9-4.7z" fill="#FBBC04"/>
                  <path d="M24 43c4.7 0 8.9-1.9 11.9-5l-5.5-5.5c-1.8 1.2-4.1 2-6.4 2-4.6 0-8.5-3.1-9.9-7.3l-5.4 4.1c2 5 7.2 8.6 13.5 8.6z" fill="#34A853"/>
                  <path d="M24 5c4.9 0 9.4 1.8 12.8 5.2l5.5-5.5C38.2 1.9 31.6 0 24 0 16 0 9 3.5 4.5 9l5.4 4.1C11.5 8.1 17.2 5 24 5z" fill="#EA4335"/>
                  <defs>
                    <linearGradient id="paint0_linear" x1="44.5" y1="20" x2="24" y2="28.5" gradientUnits="userSpaceOnUse">
                      <stop stop-color="#4285F4"/>
                      <stop offset="1" stop-color="#34A853"/>
                    </linearGradient>
                  </defs>
                </svg>
                <span>Inicia Sesión con Google</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      
      <div className="hidden lg:flex relative h-full w-1/2 items-center justify-center bg-gradient-to-br from-violet-100 to-pink-100">
        <div className="w-60 h-60 bg-gradient-to-tr from-violet-500 to-pink-500 rounded-full animate-bounce">
        </div>
      </div>
    </div>
  );
};

export default LoginPage;