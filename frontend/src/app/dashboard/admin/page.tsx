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

export default function DashboardAdmin() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [estadisticas, setEstadisticas] = useState({
    usuariosActivos: 0,
    usuariosInactivos: 0,
    usuariosBloqueados: 0,
    loginsHoy: 0,
    totalUsuarios: 0,
    totalHorarios: 0,
    totalAsistencias: 0,
    totalBoletas: 0,
    totalTramites: 0,
    totalDocumentos: 0,
    accionesHoy: 0,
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
      // Cargar datos reales de la API
      const [usuariosRes, auditoriaRes, horariosRes, asistenciasRes, boletasRes, tramitesRes, documentosRes] = await Promise.all([
        api.get('/usuarios').catch(() => ({ data: { data: [] } })),
        api.get('/auditoria').catch(() => ({ data: { data: [] } })),
        api.get('/horarios').catch(() => ({ data: { data: [] } })),
        api.get('/asistencias').catch(() => ({ data: { data: [] } })),
        api.get('/pagos/boletas').catch(() => ({ data: { data: [] } })),
        api.get('/tramites').catch(() => ({ data: { data: [] } })),
        api.get('/documentos').catch(() => ({ data: { data: [] } })),
      ]);

      const usuarios = usuariosRes.data.data || [];
      const auditorias = auditoriaRes.data.data || [];
      const horarios = horariosRes.data.data || [];
      const asistencias = asistenciasRes.data.data || [];
      const boletas = boletasRes.data.data || [];
      const tramites = tramitesRes.data.data || [];
      const documentos = documentosRes.data.data || [];

      // Calcular estadísticas
      const usuariosActivos = usuarios.filter((u: any) => u.estado === 'Activo').length;
      const usuariosInactivos = usuarios.filter((u: any) => u.estado === 'Inactivo').length;
      const usuariosBloqueados = usuarios.filter((u: any) => u.estado === 'Bloqueado').length;
      
      // Logins de hoy
      const hoy = new Date().toISOString().split('T')[0];
      const loginsHoy = auditorias.filter((a: any) => {
        const fecha = new Date(a.fechaHora).toISOString().split('T')[0];
        return fecha === hoy && a.accion?.toLowerCase().includes('login');
      }).length;

      setEstadisticas({
        usuariosActivos,
        usuariosInactivos,
        usuariosBloqueados,
        loginsHoy,
        totalUsuarios: usuarios.length,
        totalHorarios: horarios.length,
        totalAsistencias: asistencias.length,
        totalBoletas: boletas.length,
        totalTramites: tramites.length,
        totalDocumentos: documentos.length,
        accionesHoy: auditorias.filter((a: any) => {
          const fecha = new Date(a.fechaHora).toISOString().split('T')[0];
          return fecha === hoy;
        }).length,
      });
    } catch (error) {
      console.error('Error al cargar datos:', error);
      // Valores por defecto en caso de error
      setEstadisticas({
        usuariosActivos: 0,
        usuariosInactivos: 0,
        usuariosBloqueados: 0,
        loginsHoy: 0,
        totalUsuarios: 0,
        totalHorarios: 0,
        totalAsistencias: 0,
        totalBoletas: 0,
        totalTramites: 0,
        totalDocumentos: 0,
        accionesHoy: 0,
      });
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

  const totalUsuarios = estadisticas.totalUsuarios || (estadisticas.usuariosActivos + estadisticas.usuariosInactivos + estadisticas.usuariosBloqueados);
  const porcentajeActivos = totalUsuarios > 0 
    ? Math.round((estadisticas.usuariosActivos / totalUsuarios) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Dashboard Administrador
            </h1>
            <p className="text-gray-600">
              Bienvenido, <span className="font-semibold text-blue-600">{usuario.nombre}</span>
            </p>
          </div>
          
          {/* Resumen de Usuarios - Cards Mejorados */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Card Usuarios Activos */}
            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <span className="text-green-100 text-sm font-medium">Activos</span>
              </div>
              <p className="text-3xl font-bold mb-1">{estadisticas.usuariosActivos}</p>
              <p className="text-green-100 text-sm">de {totalUsuarios} usuarios</p>
            </div>

            {/* Card Usuarios Inactivos */}
            <div className="bg-gradient-to-br from-gray-500 to-gray-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                </div>
                <span className="text-gray-100 text-sm font-medium">Inactivos</span>
              </div>
              <p className="text-3xl font-bold mb-1">{estadisticas.usuariosInactivos}</p>
              <p className="text-gray-100 text-sm">Requieren atención</p>
            </div>

            {/* Card Usuarios Bloqueados */}
            {estadisticas.usuariosBloqueados > 0 && (
              <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                    </svg>
                  </div>
                  <span className="text-red-100 text-sm font-medium">Bloqueados</span>
                </div>
                <p className="text-3xl font-bold mb-1">{estadisticas.usuariosBloqueados}</p>
                <p className="text-red-100 text-sm">Acceso restringido</p>
              </div>
            )}

            {/* Card Logins Hoy */}
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-blue-100 text-sm font-medium">Logins Hoy</span>
              </div>
              <p className="text-3xl font-bold mb-1">{estadisticas.loginsHoy}</p>
              <p className="text-blue-100 text-sm">Sesiones activas</p>
            </div>
          </div>

          {/* Estadísticas Adicionales */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Estadísticas del Sistema
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{porcentajeActivos}%</p>
                  <p className="text-sm text-gray-600 mt-1">Usuarios Activos</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{totalUsuarios}</p>
                  <p className="text-sm text-gray-600 mt-1">Total de Usuarios</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Actividad del Sistema
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">{estadisticas.accionesHoy}</p>
                  <p className="text-sm text-gray-600 mt-1">Acciones Hoy</p>
                </div>
                <div className="text-center p-4 bg-indigo-50 rounded-lg">
                  <p className="text-2xl font-bold text-indigo-600">{estadisticas.loginsHoy}</p>
                  <p className="text-sm text-gray-600 mt-1">Logins Hoy</p>
                </div>
              </div>
            </div>
          </div>

          {/* Resumen por Módulos */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-6 h-6 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
              Resumen por Módulos
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer" onClick={() => router.push('/horarios')}>
                <div className="text-3xl font-bold text-blue-600 mb-2">{estadisticas.totalHorarios}</div>
                <div className="text-sm text-gray-600">Horarios</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer" onClick={() => router.push('/asistencias-todas')}>
                <div className="text-3xl font-bold text-green-600 mb-2">{estadisticas.totalAsistencias}</div>
                <div className="text-sm text-gray-600">Asistencias</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors cursor-pointer" onClick={() => router.push('/pagos')}>
                <div className="text-3xl font-bold text-yellow-600 mb-2">{estadisticas.totalBoletas}</div>
                <div className="text-sm text-gray-600">Boletas</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer" onClick={() => router.push('/tramites-rrhh')}>
                <div className="text-3xl font-bold text-purple-600 mb-2">{estadisticas.totalTramites}</div>
                <div className="text-sm text-gray-600">Trámites</div>
              </div>
              <div className="text-center p-4 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer" onClick={() => router.push('/documentos')}>
                <div className="text-3xl font-bold text-indigo-600 mb-2">{estadisticas.totalDocumentos}</div>
                <div className="text-sm text-gray-600">Documentos</div>
              </div>
              <div className="text-center p-4 bg-pink-50 rounded-lg hover:bg-pink-100 transition-colors cursor-pointer" onClick={() => router.push('/usuarios')}>
                <div className="text-3xl font-bold text-pink-600 mb-2">{estadisticas.totalUsuarios}</div>
                <div className="text-sm text-gray-600">Usuarios</div>
              </div>
            </div>
          </div>

          {/* Acceso Rápido - Cards Mejorados */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Acceso Rápido
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {/* Card Usuarios */}
              <button
                onClick={() => router.push('/usuarios')}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-left"
              >
                <div className="flex items-center mb-4">
                  <div className="bg-blue-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Usuarios</h3>
                </div>
                <p className="text-gray-600 text-sm">Gestionar usuarios</p>
              </button>

              {/* Card Horarios */}
              <button
                onClick={() => router.push('/horarios')}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-left"
              >
                <div className="flex items-center mb-4">
                  <div className="bg-green-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Horarios</h3>
                </div>
                <p className="text-gray-600 text-sm">Ver horarios</p>
              </button>

              {/* Card Asistencias */}
              <button
                onClick={() => router.push('/asistencias-todas')}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-left"
              >
                <div className="flex items-center mb-4">
                  <div className="bg-purple-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Asistencias</h3>
                </div>
                <p className="text-gray-600 text-sm">Ver asistencias</p>
              </button>

              {/* Card Pagos */}
              <button
                onClick={() => router.push('/pagos')}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-left"
              >
                <div className="flex items-center mb-4">
                  <div className="bg-yellow-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Pagos</h3>
                </div>
                <p className="text-gray-600 text-sm">Ver pagos</p>
              </button>

              {/* Card Documentos */}
              <button
                onClick={() => router.push('/documentos')}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-left"
              >
                <div className="flex items-center mb-4">
                  <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Documentos</h3>
                </div>
                <p className="text-gray-600 text-sm">Ver documentos</p>
              </button>

              {/* Card Trámites */}
              <button
                onClick={() => router.push('/tramites-rrhh')}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-left"
              >
                <div className="flex items-center mb-4">
                  <div className="bg-red-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Trámites</h3>
                </div>
                <p className="text-gray-600 text-sm">Ver trámites</p>
              </button>

              {/* Card Auditoría */}
              <button
                onClick={() => router.push('/auditoria')}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-left"
              >
                <div className="flex items-center mb-4">
                  <div className="bg-teal-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Auditoría</h3>
                </div>
                <p className="text-gray-600 text-sm">Ver auditoría</p>
              </button>

              {/* Card Configuración */}
              <button
                onClick={() => router.push('/configuracion')}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 text-left"
              >
                <div className="flex items-center mb-4">
                  <div className="bg-gray-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Configuración</h3>
                </div>
                <p className="text-gray-600 text-sm">Configurar sistema</p>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

