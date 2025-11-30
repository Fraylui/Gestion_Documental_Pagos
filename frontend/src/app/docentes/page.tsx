'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Usuario {
  id: number;
  email: string;
  nombre: string;
  rol: string;
}

interface Docente {
  idDocente: number;
  codigoDocente: string;
  tipoContrato: string;
  tarifaHora: number;
  cuentaBancaria?: string;
  banco?: string;
  estado: string;
  fechaIngreso?: string;
  usuario: {
    idUsuario: number;
    dni: string;
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    email: string;
    telefono: string;
  };
}

export default function DocentesPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [docentes, setDocentes] = useState<Docente[]>([]);
  const [docentesFiltrados, setDocentesFiltrados] = useState<Docente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroTipoContrato, setFiltroTipoContrato] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const usuarioData = localStorage.getItem('usuario');
    
    if (!token || !usuarioData) {
      router.push('/login');
      return;
    }

    setUsuario(JSON.parse(usuarioData));
    cargarDocentes();
  }, [router]);

  const cargarDocentes = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/catalogos/docentes');
      
      console.log('==========================================');
      console.log('FRONTEND - CARGAR DOCENTES');
      console.log('Respuesta completa:', response);
      console.log('Response.data:', response.data);
      console.log('Response.data.data:', response.data?.data);
      console.log('==========================================');
      
      // Manejar diferentes estructuras de respuesta
      let docentesData: Docente[] = [];
      if (response.data) {
        if (response.data.data && Array.isArray(response.data.data)) {
          docentesData = response.data.data;
          console.log('Usando response.data.data (array):', docentesData.length);
        } else if (Array.isArray(response.data)) {
          docentesData = response.data;
          console.log('Usando response.data (array directo):', docentesData.length);
        } else if (response.data.data && !Array.isArray(response.data.data)) {
          console.warn('response.data.data existe pero no es un array:', typeof response.data.data);
        }
      }
      
      console.log('Docentes antes de filtrar:', docentesData.length);
      console.log('Docentes raw:', docentesData);
      
      // Validar que los docentes tengan la estructura correcta
      const docentesValidos = docentesData.filter(d => {
        const esValido = d && d.idDocente;
        if (!esValido) {
          console.warn('Docente inválido filtrado:', d);
        }
        return esValido;
      });
      
      console.log('Docentes después de filtrar:', docentesValidos.length);
      console.log('Docentes válidos:', docentesValidos);
      console.log('==========================================');
      
      setDocentes(docentesValidos);
      setDocentesFiltrados(docentesValidos);
      
      if (docentesValidos.length === 0) {
        setError('No se encontraron docentes en el sistema. Verifica que haya docentes registrados en la base de datos.');
      }
    } catch (err: any) {
      console.error('==========================================');
      console.error('ERROR al cargar docentes:', err);
      console.error('Error response:', err.response);
      console.error('Error data:', err.response?.data);
      console.error('==========================================');
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          'Error al cargar la lista de docentes';
      setError(errorMessage);
      setDocentes([]);
      setDocentesFiltrados([]);
    } finally {
      setLoading(false);
    }
  };

  // Aplicar filtros
  useEffect(() => {
    let resultado = [...docentes];

    // Búsqueda por texto
    if (busqueda.trim()) {
      const busquedaLower = busqueda.toLowerCase();
      resultado = resultado.filter(d => {
        const nombreCompleto = `${d.usuario?.nombres || ''} ${d.usuario?.apellidoPaterno || ''} ${d.usuario?.apellidoMaterno || ''}`.toLowerCase();
        const email = (d.usuario?.email || '').toLowerCase();
        const codigo = (d.codigoDocente || '').toLowerCase();
        return nombreCompleto.includes(busquedaLower) || 
               email.includes(busquedaLower) || 
               codigo.includes(busquedaLower);
      });
    }

    // Filtro por estado
    if (filtroEstado) {
      resultado = resultado.filter(d => d.estado === filtroEstado);
    }

    // Filtro por tipo de contrato
    if (filtroTipoContrato) {
      resultado = resultado.filter(d => d.tipoContrato === filtroTipoContrato);
    }

    setDocentesFiltrados(resultado);
  }, [busqueda, filtroEstado, filtroTipoContrato, docentes]);

  if (loading && !usuario) {
    return <div className="p-8">Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
                  <svg className="w-10 h-10 mr-3 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Lista de Docentes
                </h1>
                <p className="text-gray-600">Gestiona y visualiza todos los docentes del sistema</p>
              </div>
              <button
                onClick={() => router.back()}
                className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-all duration-200 font-semibold shadow-lg"
              >
                Volver
              </button>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm font-medium mb-1">Total Docentes</p>
                    <p className="text-3xl font-bold">{docentes.length}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium mb-1">Docentes Activos</p>
                    <p className="text-3xl font-bold">{docentes.filter(d => d.estado === 'Activo').length}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium mb-1">Tiempo Completo</p>
                    <p className="text-3xl font-bold">{docentes.filter(d => d.tipoContrato === 'TiempoCompleto').length}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Filtros y Búsqueda */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  Filtros y Búsqueda
                </h3>
                {(busqueda || filtroEstado || filtroTipoContrato) && (
                  <button
                    onClick={() => {
                      setBusqueda('');
                      setFiltroEstado('');
                      setFiltroTipoContrato('');
                    }}
                    className="text-sm text-gray-600 hover:text-gray-900 flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Limpiar Filtros
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Búsqueda */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Buscar (Nombre, Email o Código)</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      placeholder="Buscar docente..."
                      className="block w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <svg className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>

                {/* Filtro por Estado */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estado</label>
                  <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Todos los estados</option>
                    <option value="Activo">Activo</option>
                    <option value="Licencia">Licencia</option>
                    <option value="Cesado">Cesado</option>
                  </select>
                </div>

                {/* Filtro por Tipo de Contrato */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Contrato</label>
                  <select
                    value={filtroTipoContrato}
                    onChange={(e) => setFiltroTipoContrato(e.target.value)}
                    className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Todos los tipos</option>
                    <option value="TiempoCompleto">Tiempo Completo</option>
                    <option value="TiempoParcial">Tiempo Parcial</option>
                  </select>
                </div>
              </div>

              {/* Contador de resultados */}
              <div className="mt-4 text-sm text-gray-600">
                Mostrando <span className="font-semibold">{docentesFiltrados.length}</span> de <span className="font-semibold">{docentes.length}</span> docentes
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 text-red-700 p-4 rounded mb-6">
              <div className="flex">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Tabla de Docentes */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {loading ? (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 text-lg">Cargando docentes...</p>
              </div>
            ) : docentesFiltrados.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {docentes.length === 0 ? 'No hay docentes registrados' : 'No se encontraron docentes con los filtros aplicados'}
                </h3>
                <p className="text-gray-500">
                  {docentes.length === 0 
                    ? 'Comienza agregando docentes al sistema' 
                    : 'Intenta ajustar los filtros de búsqueda'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Código
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Nombre Completo
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Tipo Contrato
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Tarifa/Hora
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Estado
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {docentesFiltrados.map((docente, index) => (
                      <tr 
                        key={docente.idDocente} 
                        className={`hover:bg-blue-50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {docente.codigoDocente}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="font-medium">
                            {docente.usuario?.nombres || ''} {docente.usuario?.apellidoPaterno || ''} {docente.usuario?.apellidoMaterno || ''}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {docente.usuario?.email || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {docente.tipoContrato || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          S/ {docente.tarifaHora ? parseFloat(docente.tarifaHora.toString()).toFixed(2) : '0.00'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            docente.estado === 'Activo' 
                              ? 'bg-green-100 text-green-800' 
                              : docente.estado === 'Licencia'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {docente.estado || 'N/A'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}







