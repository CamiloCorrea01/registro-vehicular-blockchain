import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-violet-700 text-white text-center p-5 mt-10 rounded-t-xl shadow-lg">
            <p className="text-sm">© 2025 Registro Vehicular dApp. Todos los derechos reservados.</p>
            <div className="flex justify-center gap-6 mt-3 text-sm">
              <Link to="/terms" className="hover:text-violet-200 transition-colors duration-200">Términos</Link>
              <Link to="/privacy" className="hover:text-violet-200 transition-colors duration-200">Privacidad</Link>
              <Link to="/contact" className="hover:text-violet-200 transition-colors duration-200">Contacto</Link>
            </div>
    </footer>
  );
};

export default Footer;
