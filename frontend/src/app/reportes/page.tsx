'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Reporte {
  titulo: string;
  descripcion: string;
  datos: any;
  tipo: string;
}

export default function ReportesPage() {
  const router = useRouter();
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroMes, setFiltroMes] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    cargarReportes();
  }, [router, filtroMes]);

  const cargarReportes = async () => {
    try {
      setLoading(true);
      
      // Solo cargar datos financieros
      const boletasRes = await api.get('/pagos/boletas').catch(() => ({ data: { data: [] } }));
      const boletas = boletasRes.data.data || [];

      // Filtrar por mes
      const mes = filtroMes;
      const mesNombre = new Date(mes + '-01').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
      
      // Obtener número de mes para comparación
      const numeroMes = parseInt(mes.split('-')[1]);
      const nombreMes = obtenerNombreMes(numeroMes);
      
      const boletasMes = boletas.filter((b: any) => {
        if (!b.mes || !b.anio) return false;
        const mesBoleta = obtenerNumeroMes(b.mes);
        const anioBoleta = b.anio;
        const anioFiltro = parseInt(mes.split('-')[0]);
        return mesBoleta === numeroMes && anioBoleta === anioFiltro;
      });

      // Calcular estadísticas por docente
      const boletasPorDocente: { [key: string]: { nombre: string; total: number; monto: number } } = {};
      boletasMes.forEach((b: any) => {
        const key = b.docenteId || 'sin-docente';
        if (!boletasPorDocente[key]) {
          boletasPorDocente[key] = {
            nombre: b.docenteNombre || 'Sin nombre',
            total: 0,
            monto: 0,
          };
        }
        boletasPorDocente[key].total++;
        boletasPorDocente[key].monto += parseFloat(b.totalNeto) || 0;
      });

      // Calcular estadísticas por estado
      const boletasPorEstado: { [key: string]: number } = {};
      boletasMes.forEach((b: any) => {
        const estado = b.estado || 'Sin estado';
        boletasPorEstado[estado] = (boletasPorEstado[estado] || 0) + 1;
      });

      // Calcular totales
      const totalPagar = boletasMes.reduce((sum: number, b: any) => 
        sum + (parseFloat(b.totalNeto) || 0), 0
      );
      const totalSubtotal = boletasMes.reduce((sum: number, b: any) => 
        sum + (parseFloat(b.subtotal) || 0), 0
      );
      const totalDescontado = boletasMes.reduce((sum: number, b: any) => 
        sum + (parseFloat(b.descuentos) || 0), 0
      );
      const totalHoras = boletasMes.reduce((sum: number, b: any) => 
        sum + (parseFloat(b.totalHoras) || 0), 0
      );

      // Generar reportes SOLO financieros
      const reportesGenerados: Reporte[] = [
        {
          titulo: 'Resumen de Pagos del Mes',
          descripcion: `Boletas generadas en ${mesNombre}`,
          tipo: 'pagos',
          datos: {
            total: boletasMes.length,
            totalPagar,
            totalSubtotal,
            totalDescontado,
            totalHoras: totalHoras.toFixed(2),
            generadas: boletasMes.filter((b: any) => b.estado === 'Generada').length,
            enviadasRRHH: boletasMes.filter((b: any) => b.estado === 'EnviadaRRHH').length,
            enviadasDocente: boletasMes.filter((b: any) => b.estado === 'EnviadaDocente').length,
            firmadas: boletasMes.filter((b: any) => b.estado === 'Firmada').length,
            pagadas: boletasMes.filter((b: any) => b.estado === 'Pagada').length,
            observadas: boletasMes.filter((b: any) => b.estado === 'Observada').length,
            promedioPorBoleta: boletasMes.length > 0 ? totalPagar / boletasMes.length : 0,
          },
        },
        {
          titulo: 'Pagos por Docente',
          descripcion: `Distribución de pagos por docente en ${mesNombre}`,
          tipo: 'pagosPorDocente',
          datos: {
            totalDocentes: Object.keys(boletasPorDocente).length,
            porDocente: boletasPorDocente,
          },
        },
        {
          titulo: 'Estados de Boletas',
          descripcion: `Distribución de boletas por estado en ${mesNombre}`,
          tipo: 'estados',
          datos: {
            total: boletasMes.length,
            porEstado: boletasPorEstado,
          },
        },
        {
          titulo: 'Análisis Financiero',
          descripcion: `Análisis detallado de pagos en ${mesNombre}`,
          tipo: 'analisis',
          datos: {
            subtotalBruto: totalSubtotal,
            descuentos: totalDescontado,
            totalNeto: totalPagar,
            porcentajeDescuento: totalSubtotal > 0 ? (totalDescontado / totalSubtotal) * 100 : 0,
            totalHoras: totalHoras.toFixed(2),
            promedioPorHora: totalHoras > 0 ? totalPagar / totalHoras : 0,
            promedioPorBoleta: boletasMes.length > 0 ? totalPagar / boletasMes.length : 0,
          },
        },
      ];

      setReportes(reportesGenerados);
    } catch (error) {
      console.error('Error al cargar reportes:', error);
    } finally {
      setLoading(false);
    }
  };

  const obtenerNombreMes = (numero: number): string => {
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return meses[numero - 1] || '';
  };

  const obtenerNumeroMes = (mes: string): number => {
    const meses: { [key: string]: number } = {
      'Enero': 1, 'Febrero': 2, 'Marzo': 3, 'Abril': 4, 'Mayo': 5, 'Junio': 6,
      'Julio': 7, 'Agosto': 8, 'Septiembre': 9, 'Octubre': 10, 'Noviembre': 11, 'Diciembre': 12
    };
    return meses[mes] || 1;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando reportes...</p>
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
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
                  <svg className="w-10 h-10 mr-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Reportes Financieros
                </h1>
                <p className="text-gray-600">Análisis detallado de pagos, boletas y estadísticas financieras</p>
              </div>
              <div className="mt-4 md:mt-0">
                <div className="bg-white rounded-xl shadow-md p-4 flex items-center gap-3">
                  <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">Mes:</label>
                  <input
                    type="month"
                    value={filtroMes}
                    onChange={(e) => setFiltroMes(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={cargarReportes}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
                  >
                    Actualizar
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Estadísticas Generales Financieras */}
          {reportes.length > 0 && reportes[0].tipo === 'pagos' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium mb-1">Total a Pagar</p>
                    <p className="text-2xl font-bold">S/ {(reportes[0].datos.totalPagar || 0).toFixed(2)}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium mb-1">Total Boletas</p>
                    <p className="text-3xl font-bold">{reportes[0].datos.total || 0}</p>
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
                    <p className="text-purple-100 text-sm font-medium mb-1">Firmadas</p>
                    <p className="text-3xl font-bold">{reportes[0].datos.firmadas || 0}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-100 text-sm font-medium mb-1">Descontado</p>
                    <p className="text-2xl font-bold">S/ {(reportes[0].datos.totalDescontado || 0).toFixed(2)}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reportes.map((reporte, index) => {
              const getCardColor = () => {
                const colors = [
                  'from-indigo-500 to-indigo-600',
                  'from-blue-500 to-blue-600',
                  'from-green-500 to-green-600',
                  'from-purple-500 to-purple-600',
                  'from-orange-500 to-orange-600',
                  'from-pink-500 to-pink-600',
                  'from-teal-500 to-teal-600',
                ];
                return colors[index % colors.length];
              };

              const getIcon = () => {
                const icons = {
                  'pagos': (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                  'pagosPorDocente': (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  ),
                  'estados': (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  ),
                  'analisis': (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  ),
                };
                return icons[reporte.tipo as keyof typeof icons] || icons.pagos;
              };

              return (
                <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-200">
                  <div className={`bg-gradient-to-r ${getCardColor()} text-white p-6`}>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold">{reporte.titulo}</h2>
                      <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                        {getIcon()}
                      </div>
                    </div>
                    <p className="text-sm text-white text-opacity-90">{reporte.descripcion}</p>
                  </div>
                  
                  <div className="p-6 space-y-3">
                  {reporte.tipo === 'pagos' && (
                    <>
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                        <span className="text-gray-700 font-medium">Total de boletas:</span>
                        <span className="text-2xl font-bold text-blue-600">{reporte.datos.total || 0}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border-2 border-green-200">
                        <span className="text-gray-700 font-semibold">Total a pagar:</span>
                        <span className="text-2xl font-bold text-green-600">
                          S/ {(reporte.datos.totalPagar || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-700 font-medium">Subtotal bruto:</span>
                        <span className="text-xl font-bold text-gray-700">
                          S/ {(reporte.datos.totalSubtotal || 0).toFixed(2)}
                        </span>
                      </div>
                      {reporte.datos.totalDescontado > 0 && (
                        <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                          <span className="text-gray-700 font-medium">Total descontado:</span>
                          <span className="text-xl font-bold text-red-600">
                            S/ {(reporte.datos.totalDescontado || 0).toFixed(2)}
                          </span>
                        </div>
                      )}
                      {reporte.datos.totalHoras && (
                        <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                          <span className="text-gray-700 font-medium">Total horas trabajadas:</span>
                          <span className="text-xl font-bold text-purple-600">
                            {reporte.datos.totalHoras}h
                          </span>
                        </div>
                      )}
                      <div className="pt-3 border-t border-gray-200 grid grid-cols-2 gap-3">
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span className="text-sm text-gray-600">Generadas:</span>
                          <span className="text-sm font-bold text-gray-700">{reporte.datos.generadas || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                          <span className="text-sm text-gray-600">Enviadas a RRHH:</span>
                          <span className="text-sm font-bold text-yellow-600">{reporte.datos.enviadasRRHH || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                          <span className="text-sm text-gray-600">Enviadas a Docente:</span>
                          <span className="text-sm font-bold text-purple-600">{reporte.datos.enviadasDocente || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                          <span className="text-sm text-gray-600">Firmadas:</span>
                          <span className="text-sm font-bold text-green-600">{reporte.datos.firmadas || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span className="text-sm text-gray-600">Pagadas:</span>
                          <span className="text-sm font-bold text-gray-600">{reporte.datos.pagadas || 0}</span>
                        </div>
                        {reporte.datos.observadas > 0 && (
                          <div className="flex justify-between items-center p-2 bg-orange-50 rounded">
                            <span className="text-sm text-gray-600">Observadas:</span>
                            <span className="text-sm font-bold text-orange-600">{reporte.datos.observadas || 0}</span>
                          </div>
                        )}
                      </div>
                      {reporte.datos.promedioPorBoleta > 0 && (
                        <div className="pt-3 border-t border-gray-200">
                          <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                            <span className="text-gray-700 font-medium">Promedio por boleta:</span>
                            <span className="text-lg font-bold text-blue-600">
                              S/ {(reporte.datos.promedioPorBoleta || 0).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {reporte.tipo === 'pagosPorDocente' && (
                    <>
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                        <span className="text-gray-700 font-medium">Total de docentes:</span>
                        <span className="text-2xl font-bold text-blue-600">{reporte.datos.totalDocentes || 0}</span>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-sm font-semibold text-gray-700 mb-3">Pagos por docente:</p>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {Object.entries(reporte.datos.porDocente || {}).map(([key, data]: [string, any]) => (
                            <div key={key} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-semibold text-gray-900">{data.nombre}</span>
                                <span className="text-sm font-bold text-green-600">S/ {data.monto.toFixed(2)}</span>
                              </div>
                              <div className="text-xs text-gray-500">
                                {data.total} boleta{data.total !== 1 ? 's' : ''}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {reporte.tipo === 'estados' && (
                    <>
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                        <span className="text-gray-700 font-medium">Total de boletas:</span>
                        <span className="text-2xl font-bold text-blue-600">{reporte.datos.total || 0}</span>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-sm font-semibold text-gray-700 mb-3">Distribución por estado:</p>
                        <div className="space-y-2">
                          {Object.entries(reporte.datos.porEstado || {}).map(([estado, count]) => {
                            const getEstadoColor = (est: string) => {
                              const colors: { [key: string]: string } = {
                                'Generada': 'bg-blue-50 text-blue-600',
                                'EnviadaRRHH': 'bg-yellow-50 text-yellow-600',
                                'EnviadaDocente': 'bg-purple-50 text-purple-600',
                                'Firmada': 'bg-green-50 text-green-600',
                                'Pagada': 'bg-gray-50 text-gray-600',
                                'Observada': 'bg-orange-50 text-orange-600',
                              };
                              return colors[est] || 'bg-gray-50 text-gray-600';
                            };
                            return (
                              <div key={estado} className={`flex justify-between items-center p-3 rounded-lg ${getEstadoColor(estado)}`}>
                                <span className="text-sm font-medium">{estado}:</span>
                                <span className="text-lg font-bold">{count as number}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}

                  {reporte.tipo === 'analisis' && (
                    <>
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border-2 border-green-200">
                        <span className="text-gray-700 font-semibold">Subtotal Bruto:</span>
                        <span className="text-2xl font-bold text-green-600">
                          S/ {(reporte.datos.subtotalBruto || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                        <span className="text-gray-700 font-medium">Descuentos Totales:</span>
                        <span className="text-xl font-bold text-red-600">
                          S/ {(reporte.datos.descuentos || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border-2 border-blue-200">
                        <span className="text-gray-700 font-semibold">Total Neto:</span>
                        <span className="text-2xl font-bold text-blue-600">
                          S/ {(reporte.datos.totalNeto || 0).toFixed(2)}
                        </span>
                      </div>
                      <div className="pt-3 border-t border-gray-200 space-y-2">
                        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                          <span className="text-sm text-gray-600">% Descuento:</span>
                          <span className="text-sm font-bold text-gray-900">
                            {(reporte.datos.porcentajeDescuento || 0).toFixed(2)}%
                          </span>
                        </div>
                        {reporte.datos.totalHoras && (
                          <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                            <span className="text-sm text-gray-600">Total horas:</span>
                            <span className="text-sm font-bold text-purple-600">
                              {reporte.datos.totalHoras}h
                            </span>
                          </div>
                        )}
                        {reporte.datos.promedioPorHora > 0 && (
                          <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                            <span className="text-sm text-gray-600">Promedio por hora:</span>
                            <span className="text-sm font-bold text-green-600">
                              S/ {(reporte.datos.promedioPorHora || 0).toFixed(2)}
                            </span>
                          </div>
                        )}
                        {reporte.datos.promedioPorBoleta > 0 && (
                          <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                            <span className="text-sm text-gray-600">Promedio por boleta:</span>
                            <span className="text-sm font-bold text-blue-600">
                              S/ {(reporte.datos.promedioPorBoleta || 0).toFixed(2)}
                            </span>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Botón de Exportar */}
          <div className="mt-8 flex justify-end">
            <button
              onClick={() => alert('Función de exportación próximamente disponible')}
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Exportar Reportes
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}


