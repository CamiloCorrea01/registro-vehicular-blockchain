import React, { useState } from 'react';
import authService from '../../services/authService';
import { useNavigate, Link } from 'react-router-dom';

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cedula, setCedula] = useState('');
  const role = 'usuario'; 
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await authService.register({ username, email, password, role, cedula });
      console.log('Registration successful:', response);
      setSuccess('Registro exitoso. ¡Ahora puedes iniciar sesión!');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Error al registrarse. Inténtalo de nuevo.');
    }
  };

  return (
   
    <div className="flex flex-col lg:flex-row w-full h-screen bg-gray-100"> 

      
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4"> 

        <div className="bg-white p-8 rounded-3xl border-2 border-gray-100 max-w-sm w-full shadow-lg"> 
          <form className="space-y-4" onSubmit={handleSubmit}> 
            <h1 className="text-3xl font-semibold text-gray-900 text-center mb-2"> 
              Crea una Nueva Cuenta
            </h1>
            <p className="text-center text-gray-600 text-sm mb-6">Regístrate para gestionar tus vehículos.</p> 

            <div>
              <label htmlFor="username" className="block text-base font-medium text-gray-700">
                Nombre de Usuario
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                
                className="w-full border-2 border-gray-200 rounded-lg p-2 mt-1 bg-transparent focus:border-violet-500 focus:ring-violet-500" 
                placeholder="Ingresa tu nombre de usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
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
                autoComplete="new-password"
                required
                
                className="w-full border-2 border-gray-200 rounded-lg p-2 mt-1 bg-transparent focus:border-violet-500 focus:ring-violet-500" 
                placeholder="Crea tu Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="cedula" className="block text-base font-medium text-gray-700">
                Número de Cédula
              </label>
              <input
                id="cedula"
                name="cedula"
                type="text"
                autoComplete="off" 
                required
                className="w-full border-2 border-gray-200 rounded-lg p-2 mt-1 bg-transparent focus:border-violet-500 focus:ring-violet-500" 
                placeholder="Ingresa tu número de cédula"
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
              />
            </div>

            {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}
            {success && <p className="mt-2 text-center text-sm text-green-600">{success}</p>}

            <div className="flex flex-col gap-y-3">
              <button
                type="submit"
                
                className="w-full py-2.5 rounded-lg bg-violet-600 text-white text-base font-bold
                           active:scale-[.98] active:duration-75 transition-all hover:scale-[1.01] ease-in-out
                           hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500"
              >
                Registrarse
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
                  active:scale-[.98] active:duration-75 transition-all hover:scale-[1.01] ease-in-out">
                <svg className="w-4 h-4 mr-2" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  // ... (SVG Paths de Google) ...
                </svg>
                <span>Registrarse con Google</span>
              </button>
            </div>
          </form>
          <div className="text-center pt-2">
            <span className="font-medium text-sm text-gray-600">¿Ya tienes una cuenta?{' '}</span>
            <Link to="/login" className="font-medium text-sm text-violet-500 hover:text-violet-600">
              Inicia Sesión
            </Link>
          </div>
        </div>
      </div>

      {/* Sección Derecha: Animación o elemento visual (similar al LoginPage) */}
      <div className="hidden lg:flex relative h-full w-1/2 items-center justify-center bg-gradient-to-br from-violet-100 to-pink-100">
        <div className="w-60 h-60 bg-gradient-to-tr from-violet-500 to-pink-500 rounded-full animate-spin">
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;