'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Boleta {
  idBoleta: number;
  docenteNombre: string;
  codigoDocente: string;
  mes: string;
  anio: number;
  totalNeto: number;
  estado: string;
  observaciones?: string | null;
  fechaGeneracion?: string;
  fechaEnvio?: string;
  fechaFirma?: string;
}

export default function BoletasRrhhPage() {
  const router = useRouter();
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [boletasFiltradas, setBoletasFiltradas] = useState<Boleta[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('EnviadaRRHH'); // 'EnviadaRRHH' o 'Enviadas'
  const [showModalObservaciones, setShowModalObservaciones] = useState(false);
  const [boletaSeleccionada, setBoletaSeleccionada] = useState<Boleta | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    cargarBoletas();
  }, [router]);

  const cargarBoletas = async () => {
    try {
      // Cargar todas las boletas relevantes para RRHH
      const res = await api.get('/pagos/boletas');
      const todasLasBoletas: Boleta[] = res.data.data || [];
      
      // Filtrar solo las boletas relevantes para RRHH
      const boletasRelevantes = todasLasBoletas.filter(b => 
        b.estado === 'EnviadaRRHH' || 
        b.estado === 'EnviadaDocente' || 
        b.estado === 'Firmada' || 
        b.estado === 'Observada'
      );
      
      setBoletas(boletasRelevantes);
      aplicarFiltros(boletasRelevantes);
    } catch (error) {
      console.error('Error al cargar boletas:', error);
    } finally {
      setLoading(false);
    }
  };

  const aplicarFiltros = (boletasParaFiltrar: Boleta[]) => {
    let filtradas = boletasParaFiltrar;

    // Filtro por estado (pestaña)
    // "Recibidas de Contabilidad": Todas las boletas que fueron recibidas (estado EnviadaRRHH o posteriores)
    // Esto incluye boletas que ya fueron enviadas, firmadas, etc., porque fueron recibidas de Contabilidad
    if (filtroEstado === 'EnviadaRRHH') {
      filtradas = filtradas.filter(b => 
        b.estado === 'EnviadaRRHH' || 
        b.estado === 'EnviadaDocente' || 
        b.estado === 'Firmada' || 
        b.estado === 'Observada'
      );
    } else if (filtroEstado === 'Enviadas') {
      // "Enviadas a Docentes": Solo las que fueron enviadas al docente
      filtradas = filtradas.filter(b => 
        b.estado === 'EnviadaDocente' || 
        b.estado === 'Firmada' || 
        b.estado === 'Observada'
      );
    }

    // Filtro por búsqueda
    if (searchTerm) {
      filtradas = filtradas.filter(b =>
        b.docenteNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.codigoDocente.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.mes.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setBoletasFiltradas(filtradas);
  };

  useEffect(() => {
    aplicarFiltros(boletas);
  }, [searchTerm, filtroEstado, boletas]);

  const enviarADocente = async (idBoleta: number) => {
    if (!confirm('¿Estás seguro de enviar esta boleta al docente?')) return;
    try {
      await api.put(`/pagos/boletas/${idBoleta}/estado?estado=EnviadaDocente`);
      cargarBoletas();
      alert('✓ Boleta enviada al docente exitosamente');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al enviar boleta');
    }
  };

  // Total de boletas recibidas de Contabilidad (incluye las que ya fueron enviadas)
  const totalRecibidas = boletas.filter(b => 
    b.estado === 'EnviadaRRHH' || 
    b.estado === 'EnviadaDocente' || 
    b.estado === 'Firmada' || 
    b.estado === 'Observada'
  ).length;
  const totalEnviadas = boletas.filter(b => 
    b.estado === 'EnviadaDocente' || b.estado === 'Firmada' || b.estado === 'Observada'
  ).length;
  const totalFirmadas = boletas.filter(b => b.estado === 'Firmada').length;
  const totalConObservaciones = boletas.filter(b => b.estado === 'Observada').length;
  const totalPendientes = boletas.filter(b => b.estado === 'EnviadaRRHH').length;

  const getEstadoBadge = (estado: string) => {
    const badges: { [key: string]: string } = {
      'EnviadaRRHH': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'EnviadaDocente': 'bg-blue-100 text-blue-800 border-blue-200',
      'Firmada': 'bg-green-100 text-green-800 border-green-200',
      'Observada': 'bg-orange-100 text-orange-800 border-orange-200',
      'Pagada': 'bg-purple-100 text-purple-800 border-purple-200',
    };
    return badges[estado] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getEstadoTexto = (estado: string) => {
    const textos: { [key: string]: string } = {
      'EnviadaRRHH': 'Recibida de Contabilidad',
      'EnviadaDocente': 'Enviada al Docente',
      'Firmada': 'Firmada por Docente',
      'Observada': 'Con Observaciones',
      'Pagada': 'Pagada',
    };
    return textos[estado] || estado;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando boletas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
              <svg className="w-8 h-8 mr-3 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Gestión de Boletas
            </h1>
            <p className="text-gray-600">Revisa, envía y da seguimiento a las boletas de pago</p>
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium mb-1">Recibidas</p>
                  <p className="text-3xl font-bold">{totalRecibidas}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium mb-1">Enviadas</p>
                  <p className="text-3xl font-bold">{totalEnviadas}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium mb-1">Firmadas</p>
                  <p className="text-3xl font-bold">{totalFirmadas}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium mb-1">Con Observaciones</p>
                  <p className="text-3xl font-bold">{totalConObservaciones}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Pestañas */}
          <div className="bg-white rounded-xl shadow-md p-1 mb-6 flex gap-2">
            <button
              onClick={() => setFiltroEstado('EnviadaRRHH')}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                filtroEstado === 'EnviadaRRHH'
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Recibidas de Contabilidad ({totalRecibidas})
            </button>
            <button
              onClick={() => setFiltroEstado('Enviadas')}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                filtroEstado === 'Enviadas'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Enviadas a Docentes ({totalEnviadas})
            </button>
          </div>

          {/* Búsqueda */}
          <div className="bg-white rounded-xl shadow-md p-4 mb-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Buscar por docente, código o mes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Lista de Boletas */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {boletasFiltradas.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {filtroEstado === 'EnviadaRRHH' 
                    ? 'No hay boletas recibidas de Contabilidad' 
                    : 'No hay boletas enviadas a docentes'}
                </h3>
                <p className="text-gray-500">
                  {filtroEstado === 'EnviadaRRHH'
                    ? 'Las boletas enviadas por Contabilidad aparecerán aquí'
                    : 'Las boletas que envíes a los docentes aparecerán aquí'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Docente</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Período</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Neto</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Estado</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {boletasFiltradas.map((boleta, index) => (
                      <tr 
                        key={boleta.idBoleta}
                        className={`hover:bg-purple-50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{boleta.docenteNombre}</div>
                          <div className="text-sm text-gray-500">{boleta.codigoDocente}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {boleta.mes} {boleta.anio}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                          S/ {boleta.totalNeto?.toFixed(2) || '0.00'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-2">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getEstadoBadge(boleta.estado)}`}>
                              {getEstadoTexto(boleta.estado)}
                            </span>
                            {boleta.observaciones && (
                              <button
                                onClick={() => {
                                  setBoletaSeleccionada(boleta);
                                  setShowModalObservaciones(true);
                                }}
                                className="text-xs text-orange-600 hover:text-orange-700 flex items-center font-medium"
                              >
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                Ver observaciones
                              </button>
                            )}
                            {boleta.fechaFirma && (
                              <div className="text-xs text-gray-500 flex items-center">
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                Firmada: {new Date(boleta.fechaFirma).toLocaleDateString('es-PE')}
                              </div>
                            )}
                            {boleta.fechaEnvio && boleta.estado !== 'Firmada' && (
                              <div className="text-xs text-gray-500 flex items-center">
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Enviada: {new Date(boleta.fechaEnvio).toLocaleDateString('es-PE')}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {boleta.estado === 'EnviadaRRHH' ? (
                            <button
                              onClick={() => enviarADocente(boleta.idBoleta)}
                              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl flex items-center"
                            >
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                              </svg>
                              Enviar a Docente
                            </button>
                          ) : (
                            <div className="flex flex-col gap-2">
                              {boleta.estado === 'Firmada' && (
                                <span className="text-green-600 font-semibold flex items-center">
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  Firmada
                                </span>
                              )}
                              {boleta.estado === 'Observada' && (
                                <span className="text-orange-600 font-semibold">Con observaciones</span>
                              )}
                              {boleta.estado === 'EnviadaDocente' && (
                                <span className="text-blue-600 font-semibold">Pendiente de firma</span>
                              )}
                              {/* Mostrar que ya fue enviada si está en la pestaña de recibidas */}
                              {filtroEstado === 'EnviadaRRHH' && boleta.estado !== 'EnviadaRRHH' && (
                                <span className="text-xs text-gray-500 italic">Ya enviada al docente</span>
                              )}
                            </div>
                          )}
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

      {/* Modal de Observaciones */}
      {showModalObservaciones && boletaSeleccionada && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Observaciones de la Boleta
                </h3>
                <button
                  onClick={() => {
                    setShowModalObservaciones(false);
                    setBoletaSeleccionada(null);
                  }}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">Docente:</p>
                <p className="text-lg text-gray-900">{boletaSeleccionada.docenteNombre} ({boletaSeleccionada.codigoDocente})</p>
              </div>
              
              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">Período:</p>
                <p className="text-lg text-gray-900">{boletaSeleccionada.mes} {boletaSeleccionada.anio}</p>
              </div>

              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">Total Neto:</p>
                <p className="text-lg font-bold text-green-600">S/ {boletaSeleccionada.totalNeto?.toFixed(2) || '0.00'}</p>
              </div>

              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">Observaciones:</p>
                <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
                  <p className="text-gray-800 whitespace-pre-wrap">{boletaSeleccionada.observaciones}</p>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button
                  onClick={() => {
                    setShowModalObservaciones(false);
                    setBoletaSeleccionada(null);
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

