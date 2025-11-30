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

interface Estadisticas {
  totalPagar: number;
  boletasGeneradas: number;
  boletasFirmadas: number;
  observaciones: number;
  totalBoletas: number;
  montoDescontado: number;
  porcentajeFirmadas: number;
  boletasEnviadasRRHH: number;
  boletasEnviadasDocente: number;
  boletasPagadas: number;
  totalSubtotal: number;
  totalDocentes: number;
  promedioPorBoleta: number;
}

export default function DashboardContabilidad() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [estadisticas, setEstadisticas] = useState<Estadisticas>({
    totalPagar: 0,
    boletasGeneradas: 0,
    boletasFirmadas: 0,
    observaciones: 0,
    totalBoletas: 0,
    montoDescontado: 0,
    porcentajeFirmadas: 0,
    boletasEnviadasRRHH: 0,
    boletasEnviadasDocente: 0,
    boletasPagadas: 0,
    totalSubtotal: 0,
    totalDocentes: 0,
    promedioPorBoleta: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const usuarioData = localStorage.getItem('usuario');
    
    if (!token || !usuarioData) {
      router.push('/login');
      return;
    }

    setUsuario(JSON.parse(usuarioData));
    cargarDatos();
  }, [router]);

  const cargarDatos = async () => {
    try {
      const boletasRes = await api.get('/pagos/boletas');
      const boletas = boletasRes.data.data || [];

      const totalPagar = boletas.reduce((sum: number, b: any) => 
        sum + (parseFloat(b.totalNeto) || 0), 0
      );
      const totalSubtotal = boletas.reduce((sum: number, b: any) => 
        sum + (parseFloat(b.subtotal) || 0), 0
      );
      const montoDescontado = boletas.reduce((sum: number, b: any) => 
        sum + (parseFloat(b.descuentos) || 0), 0
      );
      
      const generadas = boletas.filter((b: any) => b.estado === 'Generada').length;
      const firmadas = boletas.filter((b: any) => b.estado === 'Firmada').length;
      const observadas = boletas.filter((b: any) => b.estado === 'Observada').length;
      const enviadasRRHH = boletas.filter((b: any) => b.estado === 'EnviadaRRHH').length;
      const enviadasDocente = boletas.filter((b: any) => b.estado === 'EnviadaDocente').length;
      const pagadas = boletas.filter((b: any) => b.estado === 'Pagada').length;
      
      const totalBoletas = boletas.length;
      const porcentajeFirmadas = totalBoletas > 0 
        ? Math.round((firmadas / totalBoletas) * 100) 
        : 0;
      
      // Obtener docentes únicos
      const docentesUnicos = new Set(boletas.map((b: any) => b.docenteId));
      const totalDocentes = docentesUnicos.size;
      
      // Promedio por boleta
      const promedioPorBoleta = totalBoletas > 0 
        ? totalPagar / totalBoletas 
        : 0;

      setEstadisticas({
        totalPagar,
        boletasGeneradas: generadas,
        boletasFirmadas: firmadas,
        observaciones: observadas,
        totalBoletas,
        montoDescontado,
        porcentajeFirmadas,
        boletasEnviadasRRHH: enviadasRRHH,
        boletasEnviadasDocente: enviadasDocente,
        boletasPagadas: pagadas,
        totalSubtotal,
        totalDocentes,
        promedioPorBoleta,
      });
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };


  if (loading || !usuario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Header con Bienvenida */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Dashboard Contabilidad y Finanzas
            </h1>
            <p className="text-gray-600">
              Bienvenido, <span className="font-semibold text-blue-600">{usuario.nombre}</span>
            </p>
          </div>
          
          {/* Resumen Financiero - Cards Mejorados */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Card Total a Pagar */}
            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-green-100 text-sm font-medium">Total a Pagar</span>
              </div>
              <p className="text-3xl font-bold mb-1">S/ {estadisticas.totalPagar.toFixed(2)}</p>
              <p className="text-green-100 text-sm">Monto total pendiente</p>
            </div>

            {/* Card Boletas Generadas */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="text-blue-100 text-sm font-medium">Generadas</span>
              </div>
              <p className="text-3xl font-bold mb-1">{estadisticas.boletasGeneradas}</p>
              <p className="text-blue-100 text-sm">de {estadisticas.totalBoletas} boletas</p>
            </div>

            {/* Card Boletas Firmadas */}
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-purple-100 text-sm font-medium">Firmadas</span>
              </div>
              <p className="text-3xl font-bold mb-1">{estadisticas.boletasFirmadas}</p>
              <div className="flex items-center mt-2">
                <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mr-2">
                  <div 
                    className="bg-white h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${estadisticas.porcentajeFirmadas}%` }}
                  ></div>
                </div>
                <span className="text-purple-100 text-xs font-medium">{estadisticas.porcentajeFirmadas}%</span>
              </div>
            </div>

            {/* Card Observaciones */}
            <div 
              className={`p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200 ${
                estadisticas.observaciones > 0 
                  ? 'bg-gradient-to-br from-red-500 to-red-600 text-white cursor-pointer' 
                  : 'bg-gradient-to-br from-gray-400 to-gray-500 text-white'
              }`}
              onClick={() => estadisticas.observaciones > 0 && router.push('/pagos')}
              title={estadisticas.observaciones > 0 ? "Click para ver detalles" : ""}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${estadisticas.observaciones > 0 ? 'bg-white bg-opacity-20' : 'bg-white bg-opacity-10'}`}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <span className={`text-sm font-medium ${estadisticas.observaciones > 0 ? 'text-red-100' : 'text-gray-100'}`}>
                  Observaciones
                </span>
              </div>
              <p className="text-3xl font-bold mb-1">{estadisticas.observaciones}</p>
              <p className={`text-sm ${estadisticas.observaciones > 0 ? 'text-red-100' : 'text-gray-100'}`}>
                {estadisticas.observaciones > 0 ? 'Requieren atención' : 'Sin observaciones'}
              </p>
            </div>
          </div>

          {/* Estadísticas Financieras Detalladas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Resumen Financiero */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Resumen Financiero
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Subtotal Bruto:</span>
                  <span className="text-xl font-bold text-green-600">S/ {estadisticas.totalSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Total Descontado:</span>
                  <span className="text-xl font-bold text-red-600">S/ {estadisticas.montoDescontado.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <span className="text-gray-700 font-semibold">Total Neto a Pagar:</span>
                  <span className="text-2xl font-bold text-blue-600">S/ {estadisticas.totalPagar.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Promedio por Boleta:</span>
                  <span className="text-lg font-bold text-purple-600">S/ {estadisticas.promedioPorBoleta.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Estados de Boletas */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Estados de Boletas
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Generadas:</span>
                  <span className="text-xl font-bold text-blue-600">{estadisticas.boletasGeneradas}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Enviadas a RRHH:</span>
                  <span className="text-xl font-bold text-yellow-600">{estadisticas.boletasEnviadasRRHH}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Enviadas a Docente:</span>
                  <span className="text-xl font-bold text-purple-600">{estadisticas.boletasEnviadasDocente}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Firmadas:</span>
                  <span className="text-xl font-bold text-green-600">{estadisticas.boletasFirmadas}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Pagadas:</span>
                  <span className="text-xl font-bold text-gray-600">{estadisticas.boletasPagadas}</span>
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-semibold">Total de Boletas:</span>
                    <span className="text-2xl font-bold text-blue-600">{estadisticas.totalBoletas}</span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-gray-700 font-semibold">Docentes con Boletas:</span>
                    <span className="text-lg font-bold text-purple-600">{estadisticas.totalDocentes}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Acciones Rápidas - Cards Mejorados */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Acciones Rápidas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Card Gestión de Pagos */}
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="bg-green-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Gestión de Pagos</h3>
                </div>
                <p className="text-gray-600 mb-4 text-sm">Generar y gestionar boletas de pago</p>
                <button
                  onClick={() => router.push('/pagos')}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Ir a Pagos
                </button>
              </div>


              {/* Card Reportes */}
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="bg-purple-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Reportes</h3>
                </div>
                <p className="text-gray-600 mb-4 text-sm">Generar reportes financieros detallados</p>
                <button
                  onClick={() => router.push('/reportes')}
                  className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-3 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Ver Reportes
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

