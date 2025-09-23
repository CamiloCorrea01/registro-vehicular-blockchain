import React, { useState } from 'react';
import Header from '../../components/common/Header';
import vehicleService from '../../services/vehicleService';

const InitialRegistrationPage = () => {
  const [formData, setFormData] = useState({
    VIN: '',
    placa: '',
    marca: '',
    modelo: '',
    linea: '', 
    color: '',
    propietarioCedula: '', 
    hashDocumento: '',     
    fechaEvento: new Date().getTime(), 
    soatVigente: true,
    tecnomecanicaVigente: true,
    impuestosAlDia: true,
    prendasAlDia: true,
    multasPendientes: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    
    if (!formData.VIN || !formData.placa || !formData.propietarioCedula) {
      setError('VIN, Placa y Cédula del Propietario son obligatorios.');
      setLoading(false);
      return;
    }

    try {
      
      const payload = {
        vin: formData.VIN,
        placa: formData.placa,
        marca: formData.marca,
        modelo: formData.modelo,
        linea: formData.linea,
        color: formData.color,
        cedulaPropietario: formData.propietarioCedula,
        hashDocumento: formData.hashDocumento,
        fechaEvento: formData.fechaEvento,
        soatVigente: formData.soatVigente,
        tecnomecanicaVigente: formData.tecnomecanicaVigente,
        impuestosAlDia: formData.impuestosAlDia,
        prendasAlDia: formData.prendasAlDia,
        multasPendientes: formData.multasPendientes,
      };

      const response = await vehicleService.initialRegistration(payload);
      setSuccess(response.message || 'Vehículo registrado exitosamente.');
      setFormData({
        VIN: '',
        placa: '',
        marca: '',
        modelo: '',
        linea:'',
        color: '',
        propietarioCedula: '',
        hashDocumento: '',
        fechaEvento: new Date().getTime(),
        soatVigente: true,
        tecnomecanicaVigente: true,
        impuestosAlDia: true,
        prendasAlDia: true,
        multasPendientes: false,
      });
    } catch (err) {
      console.error('Error registering vehicle:', err);
      setError(err.message || 'Error al registrar el vehículo...');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Registro Inicial de un Vehículo Nuevo</h1>

        <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
          <p className="text-gray-700 mb-4">
            Como Organismo de Tránsito, asegúrate de haber verificado toda la documentación
            y la identidad del propietario presencialmente antes de proceder con el registro.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="VIN" className="block text-sm font-medium text-gray-700">VIN</label>
                <input
                  type="text"
                  name="VIN"
                  id="VIN"
                  value={formData.VIN}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="placa" className="block text-sm font-medium text-gray-700">Placa</label>
                <input
                  type="text"
                  name="placa"
                  id="placa"
                  value={formData.placa}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="marca" className="block text-sm font-medium text-gray-700">Marca</label>
                <input
                  type="text"
                  name="marca"
                  id="marca"
                  value={formData.marca}
                  onChange={handleChange}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="modelo" className="block text-sm font-medium text-gray-700">Modelo</label>
                <input
                  type="text"
                  name="modelo"
                  id="modelo"
                  value={formData.modelo}
                  onChange={handleChange}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="linea" className="block text-sm font-medium text-gray-700">Línea</label>
                <input
                  type="text"
                  name="linea"
                  id="linea"
                  value={formData.linea}
                  onChange={handleChange}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="color" className="block text-sm font-medium text-gray-700">Color</label>
                <input
                  type="text"
                  name="color"
                  id="color"
                  value={formData.color}
                  onChange={handleChange}
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="propietarioCedula" className="block text-sm font-medium text-gray-700">Cédula del Propietario Actual</label>
              <input
                type="text"
                name="propietarioCedula"
                id="propietarioCedula"
                value={formData.propietarioCedula}
                onChange={handleChange}
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="hashDocumento" className="block text-sm font-medium text-gray-700">Hash del Documento Inicial (ej. Contrato de Venta, Factura)</label>
              <input
                type="text"
                name="hashDocumento"
                id="hashDocumento"
                value={formData.hashDocumento}
                onChange={handleChange}
                placeholder="0x..."
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center">
                <input
                  id="soatVigente"
                  name="soatVigente"
                  type="checkbox"
                  checked={formData.soatVigente}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="soatVigente" className="ml-2 block text-sm text-gray-900">SOAT Vigente</label>
              </div>
              <div className="flex items-center">
                <input
                  id="tecnomecanicaVigente"
                  name="tecnomecanicaVigente"
                  type="checkbox"
                  checked={formData.tecnomecanicaVigente}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="tecnomecanicaVigente" className="ml-2 block text-sm text-gray-900">Tecnomecánica Vigente</label>
              </div>
              <div className="flex items-center">
                <input
                  id="impuestosAlDia"
                  name="impuestosAlDia"
                  type="checkbox"
                  checked={formData.impuestosAlDia}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="impuestosAlDia" className="ml-2 block text-sm text-gray-900">Impuestos al Día</label>
              </div>
              <div className="flex items-center">
                <input
                  id="prendasAlDia"
                  name="prendasAlDia"
                  type="checkbox"
                  checked={formData.prendasAlDia}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="prendasAlDia" className="ml-2 block text-sm text-gray-900">Prendas al Día</label>
              </div>
              <div className="flex items-center">
                <input
                  id="multasPendientes"
                  name="multasPendientes"
                  type="checkbox"
                  checked={formData.multasPendientes}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="multasPendientes" className="ml-2 block text-sm text-gray-900">Multas Pendientes</label>
              </div>
            </div>

            {error && <p className="text-red-600 text-sm mt-4">{error}</p>}
            {success && <p className="text-green-600 text-sm mt-4">{success}</p>}

            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              disabled={loading}
            >
              {loading ? 'Registrando...' : 'Registrar Vehículo'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InitialRegistrationPage;