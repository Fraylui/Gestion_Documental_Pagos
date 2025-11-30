'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Boleta {
  idBoleta: number;
  mes: string;
  anio: number;
  totalHoras: number;
  totalClases: number;
  totalAsistencias: number;
  totalTardanzas: number;
  totalFaltas: number;
  subtotal: number;
  descuentos: number;
  totalNeto: number;
  estado: string;
  observaciones?: string | null;
  fechaGeneracion?: string;
  fechaEnvio?: string;
  fechaFirma?: string;
}

export default function MisBoletasPage() {
  const router = useRouter();
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [boletasFiltradas, setBoletasFiltradas] = useState<Boleta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModalFirma, setShowModalFirma] = useState<number | null>(null);
  const [showModalObservaciones, setShowModalObservaciones] = useState<number | null>(null);
  const [password, setPassword] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');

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
      const res = await api.get('/pagos/mis-boletas');
      const boletasData = res.data.data || [];
      setBoletas(boletasData);
      setBoletasFiltradas(boletasData);
    } catch (error) {
      console.error('Error al cargar boletas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtradas = boletas;

    if (searchTerm) {
      filtradas = filtradas.filter(b =>
        b.mes.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.anio.toString().includes(searchTerm)
      );
    }

    if (filtroEstado) {
      filtradas = filtradas.filter(b => b.estado === filtroEstado);
    }

    setBoletasFiltradas(filtradas);
  }, [searchTerm, filtroEstado, boletas]);

  const firmarBoleta = async (idBoleta: number) => {
    if (!password) {
      alert('Por favor ingresa tu contraseña');
      return;
    }
    try {
      await api.post(`/pagos/boletas/${idBoleta}/firmar`, { password });
      setShowModalFirma(null);
      setPassword('');
      cargarBoletas();
      alert('✓ Boleta firmada exitosamente');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al firmar boleta');
    }
  };

  const handleDescargarPdf = async (idBoleta: number) => {
    try {
      const response = await fetch(`http://localhost:8080/api/pagos/boletas/${idBoleta}/pdf`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        // Obtener el nombre del archivo del header Content-Disposition si está disponible
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `boleta_${idBoleta}.pdf`;
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
          if (filenameMatch) {
            filename = filenameMatch[1];
          }
        }
        
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Error al generar PDF' }));
        alert(errorData.message || 'Error al descargar el PDF');
      }
    } catch (error) {
      console.error('Error al descargar PDF:', error);
      alert('Error al descargar el PDF. Por favor, intente nuevamente.');
    }
  };

  const handleGuardarObservaciones = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!observaciones.trim()) {
      alert('Por favor, ingresa tus observaciones');
      return;
    }
    
    if (!showModalObservaciones) return;
    
    try {
      await api.post(`/pagos/boletas/${showModalObservaciones}/observaciones`, {
        observaciones: observaciones.trim(),
      });
      setShowModalObservaciones(null);
      setObservaciones('');
      cargarBoletas();
      alert('✓ Observaciones enviadas exitosamente. El área de Contabilidad revisará tu solicitud.');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al enviar observaciones');
    }
  };

  const getEstadoBadge = (estado: string) => {
    const badges: { [key: string]: string } = {
      'Generada': 'bg-blue-100 text-blue-800',
      'EnviadaRRHH': 'bg-yellow-100 text-yellow-800',
      'EnviadaDocente': 'bg-purple-100 text-purple-800',
      'Firmada': 'bg-green-100 text-green-800',
      'Pagada': 'bg-gray-100 text-gray-800',
      'Observada': 'bg-orange-100 text-orange-800',
    };
    return badges[estado] || 'bg-gray-100 text-gray-800';
  };

  const totalPendiente = boletas
    .filter(b => b.estado === 'EnviadaDocente')
    .reduce((sum, b) => sum + (b.totalNeto || 0), 0);
  const totalFirmadas = boletas.filter(b => b.estado === 'Firmada').length;
  const totalBoletas = boletas.length;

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
              <svg className="w-8 h-8 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Mis Boletas de Pago
            </h1>
            <p className="text-gray-600">Consulta y firma tus boletas de pago mensuales</p>
          </div>

          {/* Estadísticas Rápidas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium mb-1">Total Boletas</p>
                  <p className="text-3xl font-bold">{totalBoletas}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium mb-1">Pendientes de Firma</p>
                  <p className="text-3xl font-bold">
                    {boletas.filter(b => b.estado === 'EnviadaDocente').length}
                  </p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium mb-1">Total a Recibir</p>
                  <p className="text-3xl font-bold">S/ {totalPendiente.toFixed(2)}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-2-2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-xl shadow-md p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Buscar por mes o año..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los estados</option>
                  <option value="EnviadaDocente">Pendiente de Firma</option>
                  <option value="Firmada">Firmadas</option>
                  <option value="Pagada">Pagadas</option>
                  <option value="Observada">Con Observaciones</option>
                </select>
              </div>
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
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No hay boletas disponibles</h3>
                <p className="text-gray-500">Tus boletas aparecerán aquí cuando sean generadas y enviadas</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Período</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Clases</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Asistencias</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Horas</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Neto</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Estado</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {boletasFiltradas.map((boleta, index) => (
                      <tr 
                        key={boleta.idBoleta}
                        className={`hover:bg-blue-50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{boleta.mes} {boleta.anio}</div>
                          {boleta.fechaGeneracion && (
                            <div className="text-xs text-gray-500">
                              Generada: {new Date(boleta.fechaGeneracion).toLocaleDateString()}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {boleta.totalClases}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>
                            <span className="font-medium text-green-600">{boleta.totalAsistencias}</span>
                            <span className="text-gray-400"> / {boleta.totalClases}</span>
                          </div>
                          {boleta.totalTardanzas > 0 && (
                            <div className="text-xs text-orange-600">
                              {boleta.totalTardanzas} tardanza(s)
                            </div>
                          )}
                          {boleta.totalFaltas > 0 && (
                            <div className="text-xs text-red-600">
                              {boleta.totalFaltas} falta(s)
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {boleta.totalHoras?.toFixed(2) || '0.00'}h
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-green-600">
                            S/ {boleta.totalNeto?.toFixed(2) || '0.00'}
                          </div>
                          {boleta.descuentos > 0 && (
                            <div className="text-xs text-red-600">
                              Descuentos: S/ {boleta.descuentos.toFixed(2)}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getEstadoBadge(boleta.estado)}`}>
                            {boleta.estado === 'EnviadaDocente' ? 'Pendiente de Firma' : boleta.estado}
                          </span>
                          {boleta.observaciones && (
                            <div className="mt-1 text-xs text-orange-600 flex items-center">
                              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                              Tiene observaciones
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            {/* Botón Descargar PDF */}
                            <button
                              onClick={() => handleDescargarPdf(boleta.idBoleta)}
                              className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                              title="Descargar PDF"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </button>
                            
                            {/* Botón Firmar */}
                            {boleta.estado === 'EnviadaDocente' && (
                              <button
                                onClick={() => setShowModalFirma(boleta.idBoleta)}
                                className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl flex items-center"
                              >
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Firmar
                              </button>
                            )}
                            
                            {/* Botón Dejar Observaciones */}
                            {(boleta.estado === 'EnviadaDocente' || boleta.estado === 'Generada' || boleta.estado === 'Observada') && (
                              <button
                                onClick={() => {
                                  setShowModalObservaciones(boleta.idBoleta);
                                  setObservaciones(boleta.observaciones || '');
                                }}
                                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center"
                                title="Dejar observaciones o reclamos"
                              >
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                {boleta.observaciones ? 'Ver/Editar Obs.' : 'Dejar Obs.'}
                              </button>
                            )}
                            
                            {/* Ver observaciones existentes */}
                            {boleta.observaciones && boleta.estado !== 'EnviadaDocente' && boleta.estado !== 'Generada' && (
                              <button
                                onClick={() => alert(`Observaciones:\n\n${boleta.observaciones}`)}
                                className="px-3 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                                title="Ver observaciones"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                            )}
                          </div>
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

      {/* Modal Firma */}
      {showModalFirma && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Firmar Boleta de Pago
                </h3>
                <button
                  onClick={() => {
                    setShowModalFirma(null);
                    setPassword('');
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
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 rounded">
                <p className="text-sm text-blue-700">
                  <strong>Base Legal:</strong> La firma digital tiene validez legal según el artículo 141-A del Código Civil y la Ley Nº 27269.
                </p>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Ingresa tu contraseña para firmar digitalmente esta boleta de pago:
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Contraseña *</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Ingresa tu contraseña"
                    required
                    autoFocus
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModalFirma(null);
                    setPassword('');
                  }}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => firmarBoleta(showModalFirma)}
                  disabled={!password}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Firmar Boleta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Observaciones */}
      {showModalObservaciones && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Dejar Observaciones / Reclamo
                </h3>
                <button
                  onClick={() => {
                    setShowModalObservaciones(null);
                    setObservaciones('');
                  }}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleGuardarObservaciones} className="p-6">
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-4 rounded">
                <p className="text-sm text-yellow-700">
                  <strong>Importante:</strong> Si no estás conforme con el monto o tienes algún reclamo, 
                  describe tu observación. El área de Contabilidad revisará tu solicitud.
                </p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Observaciones / Reclamo *
                  </label>
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder="Describe tu observación o reclamo sobre esta boleta..."
                    rows={5}
                    required
                    autoFocus
                  />
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModalObservaciones(null);
                    setObservaciones('');
                  }}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!observaciones.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Enviar Observaciones
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

