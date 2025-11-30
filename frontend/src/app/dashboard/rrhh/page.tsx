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

export default function DashboardRRHH() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [estadisticas, setEstadisticas] = useState({
    documentosPendientes: 0,
    documentosFirmados: 0,
    documentosVistos: 0,
    totalDocumentos: 0,
    tramitesPorRevisar: 0,
    tramitesAprobados: 0,
    tramitesRechazados: 0,
    totalTramites: 0,
    boletasRecibidas: 0,
    boletasEnviadas: 0,
    boletasPendientes: 0,
    totalBoletas: 0,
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
      const [documentosRes, tramitesRes, boletasRes] = await Promise.all([
        api.get('/documentos').catch(() => ({ data: { data: [] } })),
        api.get('/tramites').catch(() => ({ data: { data: [] } })),
        api.get('/pagos/boletas').catch(() => ({ data: { data: [] } })),
      ]);

      const documentos = documentosRes.data.data || [];
      const tramites = tramitesRes.data.data || [];
      const boletas = boletasRes.data.data || [];

      // Calcular estadísticas de documentos
      let pendientes = 0;
      let firmados = 0;
      let vistos = 0;
      documentos.forEach((doc: any) => {
        if (doc.destinatarios) {
          doc.destinatarios.forEach((dest: any) => {
            if (dest.estado === 'Firmado') firmados++;
            else if (dest.estado === 'Visto') vistos++;
            else if (dest.estado === 'Enviado') pendientes++;
          });
        }
      });

      // Calcular estadísticas de trámites
      const porRevisar = tramites.filter((t: any) => t.estado === 'Recibido' || t.estado === 'EnProceso').length;
      const aprobados = tramites.filter((t: any) => t.estado === 'Aprobado').length;
      const rechazados = tramites.filter((t: any) => t.estado === 'Rechazado').length;

      // Calcular estadísticas de boletas
      const recibidas = boletas.filter((b: any) => b.estado === 'EnviadaRRHH').length;
      const enviadas = boletas.filter((b: any) => b.estado === 'EnviadaDocente').length;
      const pendientesEnvio = boletas.filter((b: any) => b.estado === 'EnviadaRRHH').length;

      setEstadisticas({
        documentosPendientes: pendientes,
        documentosFirmados: firmados,
        documentosVistos: vistos,
        totalDocumentos: documentos.length,
        tramitesPorRevisar: porRevisar,
        tramitesAprobados: aprobados,
        tramitesRechazados: rechazados,
        totalTramites: tramites.length,
        boletasRecibidas: recibidas,
        boletasEnviadas: enviadas,
        boletasPendientes: pendientesEnvio,
        totalBoletas: boletas.length,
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

  const tasaFirma = estadisticas.totalDocumentos > 0 
    ? Math.round((estadisticas.documentosFirmados / estadisticas.totalDocumentos) * 100) 
    : 0;

  const tasaAprobacion = estadisticas.totalTramites > 0
    ? Math.round((estadisticas.tramitesAprobados / estadisticas.totalTramites) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
              <svg className="w-10 h-10 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Dashboard Recursos Humanos
            </h1>
            <p className="text-gray-600">
              Bienvenido, <span className="font-semibold text-blue-600">{usuario.nombre}</span>
            </p>
          </div>

          {/* Cards Principales */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Card Documentos */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-200">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span className="text-blue-100 text-sm font-medium">Documentos</span>
                </div>
                <p className="text-3xl font-bold mb-1">{estadisticas.documentosPendientes}</p>
                <p className="text-blue-100 text-sm">pendientes de firma</p>
              </div>
              <div className="p-6 bg-white">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total documentos:</span>
                    <span className="font-semibold text-gray-900">{estadisticas.totalDocumentos}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Firmados:</span>
                    <span className="font-semibold text-green-600">{estadisticas.documentosFirmados}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Vistos:</span>
                    <span className="font-semibold text-yellow-600">{estadisticas.documentosVistos}</span>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/documentos-gestion')}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
                >
                  Ver Documentos
                </button>
              </div>
            </div>

            {/* Card Trámites */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-200">
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span className="text-orange-100 text-sm font-medium">Trámites</span>
                </div>
                <p className="text-3xl font-bold mb-1">{estadisticas.tramitesPorRevisar}</p>
                <p className="text-orange-100 text-sm">por revisar</p>
              </div>
              <div className="p-6 bg-white">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total trámites:</span>
                    <span className="font-semibold text-gray-900">{estadisticas.totalTramites}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Aprobados:</span>
                    <span className="font-semibold text-green-600">{estadisticas.tramitesAprobados}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Rechazados:</span>
                    <span className="font-semibold text-red-600">{estadisticas.tramitesRechazados}</span>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/tramites-rrhh')}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-3 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
                >
                  Ver Trámites
                </button>
              </div>
            </div>

            {/* Card Boletas */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-200">
              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="text-green-100 text-sm font-medium">Boletas</span>
                </div>
                <p className="text-3xl font-bold mb-1">{estadisticas.boletasRecibidas}</p>
                <p className="text-green-100 text-sm">recibidas de Contabilidad</p>
              </div>
              <div className="p-6 bg-white">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total boletas:</span>
                    <span className="font-semibold text-gray-900">{estadisticas.totalBoletas}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Enviadas:</span>
                    <span className="font-semibold text-green-600">{estadisticas.boletasEnviadas}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Pendientes:</span>
                    <span className="font-semibold text-yellow-600">{estadisticas.boletasPendientes}</span>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/boletas-rrhh')}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
                >
                  Ver Boletas Recibidas
                </button>
              </div>
            </div>
          </div>

          {/* Estadísticas Adicionales */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Estadísticas de Documentos
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Tasa de Firma</p>
                    <p className="text-2xl font-bold text-blue-600">{tasaFirma}%</p>
                  </div>
                  <div className="w-16 h-16 relative">
                    <svg className="transform -rotate-90 w-16 h-16">
                      <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="none" className="text-blue-200" />
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 28}`}
                        strokeDashoffset={`${2 * Math.PI * 28 * (1 - tasaFirma / 100)}`}
                        className="text-blue-600"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-bold text-blue-600">{tasaFirma}%</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{estadisticas.documentosFirmados}</p>
                    <p className="text-xs text-gray-600 mt-1">Firmados</p>
                  </div>
                  <div className="text-center p-3 bg-yellow-50 rounded-lg">
                    <p className="text-2xl font-bold text-yellow-600">{estadisticas.documentosVistos}</p>
                    <p className="text-xs text-gray-600 mt-1">Vistos</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Estadísticas de Trámites
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Tasa de Aprobación</p>
                    <p className="text-2xl font-bold text-orange-600">{tasaAprobacion}%</p>
                  </div>
                  <div className="w-16 h-16 relative">
                    <svg className="transform -rotate-90 w-16 h-16">
                      <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="none" className="text-orange-200" />
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 28}`}
                        strokeDashoffset={`${2 * Math.PI * 28 * (1 - tasaAprobacion / 100)}`}
                        className="text-orange-600"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-bold text-orange-600">{tasaAprobacion}%</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{estadisticas.tramitesAprobados}</p>
                    <p className="text-xs text-gray-600 mt-1">Aprobados</p>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded-lg">
                    <p className="text-2xl font-bold text-red-600">{estadisticas.tramitesRechazados}</p>
                    <p className="text-xs text-gray-600 mt-1">Rechazados</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Acciones Rápidas Mejoradas */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Acciones Rápidas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <button
                onClick={() => router.push('/documentos-gestion')}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex flex-col items-center"
              >
                <svg className="w-8 h-8 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span>Enviar Documento</span>
              </button>
              <button
                onClick={() => router.push('/tramites-rrhh')}
                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex flex-col items-center"
              >
                <svg className="w-8 h-8 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span>Revisar Trámites</span>
              </button>
              <button
                onClick={() => router.push('/boletas-rrhh')}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex flex-col items-center"
              >
                <svg className="w-8 h-8 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Distribuir Boletas</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
