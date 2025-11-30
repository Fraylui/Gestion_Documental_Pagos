'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Asistencia {
  idAsistencia: number;
  cursoNombre: string;
  nombreAula: string;
  fecha: string;
  horaEntrada: string;
  horaSalida: string;
  minutosTardanza: number;
  estado: string;
  horasTrabajadas: number;
  montoPagar: number;
  descuento: number;
}

export default function AsistenciasPage() {
  const router = useRouter();
  const [asistencias, setAsistencias] = useState<Asistencia[]>([]);
  const [asistenciasFiltradas, setAsistenciasFiltradas] = useState<Asistencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroFechaInicio, setFiltroFechaInicio] = useState('');
  const [filtroFechaFin, setFiltroFechaFin] = useState('');
  const [filtroCurso, setFiltroCurso] = useState('');
  const [filtroMes, setFiltroMes] = useState('');
  const [vistaResumen, setVistaResumen] = useState<'tabla' | 'resumen'>('tabla');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    cargarAsistencias();
  }, [router]);

  const cargarAsistencias = async () => {
    try {
      const response = await api.get('/asistencias/mis-asistencias');
      const data = response.data.data || [];
      setAsistencias(data);
      setAsistenciasFiltradas(data);
    } catch (error) {
      console.error('Error al cargar asistencias:', error);
    } finally {
      setLoading(false);
    }
  };

  // Obtener lista única de cursos para el filtro
  const cursosUnicos = Array.from(new Set(asistencias.map(a => a.cursoNombre))).sort();

  useEffect(() => {
    let filtradas = asistencias;

    // Filtro por búsqueda
    if (searchTerm) {
      filtradas = filtradas.filter(a =>
        a.cursoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.nombreAula.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.fecha.includes(searchTerm)
      );
    }

    // Filtro por estado
    if (filtroEstado) {
      filtradas = filtradas.filter(a => a.estado === filtroEstado);
    }

    // Filtro por curso
    if (filtroCurso) {
      filtradas = filtradas.filter(a => a.cursoNombre === filtroCurso);
    }

    // Filtro por mes
    if (filtroMes) {
      filtradas = filtradas.filter(a => {
        const fechaAsistencia = new Date(a.fecha);
        const mesAnio = `${fechaAsistencia.getFullYear()}-${String(fechaAsistencia.getMonth() + 1).padStart(2, '0')}`;
        return mesAnio === filtroMes;
      });
    }

    // Filtro por fecha inicio
    if (filtroFechaInicio) {
      const fechaInicio = new Date(filtroFechaInicio);
      filtradas = filtradas.filter(a => {
        const fechaAsistencia = new Date(a.fecha);
        return fechaAsistencia >= fechaInicio;
      });
    }

    // Filtro por fecha fin
    if (filtroFechaFin) {
      const fechaFin = new Date(filtroFechaFin);
      filtradas = filtradas.filter(a => {
        const fechaAsistencia = new Date(a.fecha);
        return fechaAsistencia <= fechaFin;
      });
    }

    setAsistenciasFiltradas(filtradas);
  }, [searchTerm, filtroEstado, filtroFechaInicio, filtroFechaFin, filtroCurso, filtroMes, asistencias]);

  const getEstadoBadge = (estado: string) => {
    const badges: { [key: string]: string } = {
      'Presente': 'bg-green-100 text-green-800 border-green-200',
      'Tardanza': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Falta': 'bg-red-100 text-red-800 border-red-200',
      'FaltaJustificada': 'bg-blue-100 text-blue-800 border-blue-200',
    };
    return badges[estado] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const formatTime = (timeString: string) => {
    if (!timeString) return '-';
    try {
      const time = timeString.split('.')[0]; // Remover milisegundos
      return time.substring(0, 5); // HH:mm
    } catch {
      return timeString;
    }
  };

  // Calcular estadísticas (usando asistencias filtradas)
  const totalAsistencias = asistenciasFiltradas.length;
  const presentes = asistenciasFiltradas.filter(a => a.estado === 'Presente').length;
  const tardanzas = asistenciasFiltradas.filter(a => a.estado === 'Tardanza').length;
  const faltas = asistenciasFiltradas.filter(a => a.estado === 'Falta').length;
  const totalHoras = asistenciasFiltradas.reduce((sum, a) => sum + (a.horasTrabajadas || 0), 0);
  const totalMonto = asistenciasFiltradas.reduce((sum, a) => sum + (a.montoPagar || 0), 0);
  const totalDescuento = asistenciasFiltradas.reduce((sum, a) => sum + (a.descuento || 0), 0);
  const montoBruto = totalMonto + totalDescuento; // Monto antes de descuentos

  // Agrupar por curso para el resumen
  const resumenPorCurso = asistenciasFiltradas.reduce((acc: any, a) => {
    if (!acc[a.cursoNombre]) {
      acc[a.cursoNombre] = {
        curso: a.cursoNombre,
        clases: 0,
        horas: 0,
        montoBruto: 0,
        descuentos: 0,
        montoNeto: 0,
      };
    }
    acc[a.cursoNombre].clases++;
    acc[a.cursoNombre].horas += a.horasTrabajadas || 0;
    acc[a.cursoNombre].montoBruto += (a.montoPagar || 0) + (a.descuento || 0);
    acc[a.cursoNombre].descuentos += a.descuento || 0;
    acc[a.cursoNombre].montoNeto += a.montoPagar || 0;
    return acc;
  }, {});

  const resumenCursos = Object.values(resumenPorCurso).sort((a: any, b: any) => 
    b.montoNeto - a.montoNeto
  );

  // Generar lista de meses disponibles
  const mesesDisponibles = Array.from(new Set(asistencias.map(a => {
    const fecha = new Date(a.fecha);
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
  }))).sort().reverse();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando asistencias...</p>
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
              <svg className="w-10 h-10 mr-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Mis Asistencias
            </h1>
            <p className="text-gray-600">Consulta el registro de tus asistencias y el cálculo de pagos</p>
          </div>

          {/* Estadísticas Rápidas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium mb-1">Total Asistencias</p>
                  <p className="text-3xl font-bold">{totalAsistencias}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium mb-1">Presentes</p>
                  <p className="text-3xl font-bold">{presentes}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium mb-1">Horas Trabajadas</p>
                  <p className="text-3xl font-bold">{totalHoras.toFixed(2)}h</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 text-sm font-medium mb-1">Total a Recibir</p>
                  <p className="text-3xl font-bold">S/ {totalMonto.toFixed(2)}</p>
                  {montoBruto > totalMonto && (
                    <p className="text-emerald-200 text-xs mt-1">
                      Bruto: S/ {montoBruto.toFixed(2)}
                    </p>
                  )}
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Resumen Financiero Detallado */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-blue-800">Monto Bruto</p>
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-2xl font-bold text-blue-900">S/ {montoBruto.toFixed(2)}</p>
              <p className="text-xs text-blue-700 mt-1">Antes de descuentos</p>
            </div>

            <div className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-red-800">Total Descontado</p>
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </div>
              <p className="text-2xl font-bold text-red-900">S/ {totalDescuento.toFixed(2)}</p>
              <p className="text-xs text-red-700 mt-1">
                {montoBruto > 0 ? `${((totalDescuento / montoBruto) * 100).toFixed(1)}% del total` : 'Sin descuentos'}
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-green-800">Monto Neto</p>
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-2xl font-bold text-green-900">S/ {totalMonto.toFixed(2)}</p>
              <p className="text-xs text-green-700 mt-1">Después de descuentos</p>
            </div>
          </div>

          {/* Estadísticas Adicionales */}
          {(tardanzas > 0 || faltas > 0 || totalDescuento > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {tardanzas > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-700 font-medium">Tardanzas</p>
                      <p className="text-2xl font-bold text-yellow-600">{tardanzas}</p>
                    </div>
                    <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              )}
              {faltas > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-red-700 font-medium">Faltas</p>
                      <p className="text-2xl font-bold text-red-600">{faltas}</p>
                    </div>
                    <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                </div>
              )}
              {totalDescuento > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-orange-700 font-medium">Total Descontado</p>
                      <p className="text-2xl font-bold text-orange-600">S/ {totalDescuento.toFixed(2)}</p>
                    </div>
                    <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pestañas de Vista */}
          <div className="bg-white rounded-xl shadow-md p-1 mb-6 flex gap-2">
            <button
              onClick={() => setVistaResumen('tabla')}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                vistaResumen === 'tabla'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Vista de Tabla
            </button>
            <button
              onClick={() => setVistaResumen('resumen')}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                vistaResumen === 'resumen'
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Resumen por Curso
            </button>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-xl shadow-md p-4 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filtros de Búsqueda
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Buscar por curso o aula..."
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
                  <option value="Presente">Presente</option>
                  <option value="Tardanza">Tardanza</option>
                  <option value="Falta">Falta</option>
                  <option value="FaltaJustificada">Falta Justificada</option>
                </select>
              </div>
              <div>
                <input
                  type="date"
                  value={filtroFechaInicio}
                  onChange={(e) => setFiltroFechaInicio(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Fecha inicio"
                />
              </div>
              <div>
                <input
                  type="date"
                  value={filtroFechaFin}
                  onChange={(e) => setFiltroFechaFin(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Fecha fin"
                />
              </div>
              <div>
                <select
                  value={filtroCurso}
                  onChange={(e) => setFiltroCurso(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los cursos</option>
                  {cursosUnicos.map(curso => (
                    <option key={curso} value={curso}>{curso}</option>
                  ))}
                </select>
              </div>
              <div>
                <select
                  value={filtroMes}
                  onChange={(e) => setFiltroMes(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los meses</option>
                  {mesesDisponibles.map(mes => {
                    const [anio, mesNum] = mes.split('-');
                    const fecha = new Date(parseInt(anio), parseInt(mesNum) - 1);
                    const nombreMes = fecha.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
                    return (
                      <option key={mes} value={mes}>
                        {nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1)}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
            {(filtroEstado || filtroCurso || filtroMes || filtroFechaInicio || filtroFechaFin || searchTerm) && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Mostrando {asistenciasFiltradas.length} de {asistencias.length} asistencias
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFiltroEstado('');
                    setFiltroCurso('');
                    setFiltroMes('');
                    setFiltroFechaInicio('');
                    setFiltroFechaFin('');
                  }}
                  className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Limpiar filtros
                </button>
              </div>
            )}
          </div>

          {/* Vista de Resumen por Curso */}
          {vistaResumen === 'resumen' && (
            <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Resumen de Pagos por Curso
                </h3>
                {resumenCursos.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No hay datos para mostrar</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {resumenCursos.map((resumen: any, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-lg font-bold text-gray-900">{resumen.curso}</h4>
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                            {resumen.clases} clase{resumen.clases !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div>
                            <p className="text-xs text-gray-600 mb-1">Horas Trabajadas</p>
                            <p className="text-lg font-bold text-gray-900">{resumen.horas.toFixed(2)}h</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600 mb-1">Monto Bruto</p>
                            <p className="text-lg font-bold text-blue-600">S/ {resumen.montoBruto.toFixed(2)}</p>
                          </div>
                        </div>
                        {resumen.descuentos > 0 && (
                          <div className="mb-3 p-3 bg-red-50 border-l-4 border-red-500 rounded">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-red-800">Descuentos:</span>
                              <span className="text-sm font-bold text-red-600">-S/ {resumen.descuentos.toFixed(2)}</span>
                            </div>
                          </div>
                        )}
                        <div className="pt-3 border-t border-gray-200">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-gray-700">Total Neto:</span>
                            <span className="text-xl font-bold text-green-600">S/ {resumen.montoNeto.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tabla de Asistencias */}
          {vistaResumen === 'tabla' && (
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {asistenciasFiltradas.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No hay asistencias registradas</h3>
                <p className="text-gray-500">Tus asistencias aparecerán aquí cuando marques entrada y salida</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Curso
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Aula
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Entrada
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Salida
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Horas
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Monto Bruto
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Descuento
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Monto Neto
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {asistenciasFiltradas.map((asistencia, index) => (
                      <tr 
                        key={asistencia.idAsistencia}
                        className={`hover:bg-blue-50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {new Date(asistencia.fecha).toLocaleDateString('es-PE', { 
                              weekday: 'short', 
                              day: '2-digit', 
                              month: 'short',
                              year: 'numeric'
                            })}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{asistencia.cursoNombre}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{asistencia.nombreAula}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-blue-600">
                            {formatTime(asistencia.horaEntrada)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-purple-600">
                            {formatTime(asistencia.horaSalida)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">
                            {asistencia.horasTrabajadas?.toFixed(2) || '0.00'}h
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getEstadoBadge(asistencia.estado)}`}>
                            {asistencia.estado === 'Presente' ? '✓ Presente' : asistencia.estado}
                          </span>
                          {asistencia.minutosTardanza > 0 && (
                            <div className="mt-1 text-xs text-yellow-600 flex items-center">
                              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              {asistencia.minutosTardanza} min tarde
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-blue-600">
                            S/ {((asistencia.montoPagar || 0) + (asistencia.descuento || 0)).toFixed(2)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {asistencia.descuento > 0 ? (
                            <div className="text-sm font-semibold text-red-600 flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                              S/ {asistencia.descuento.toFixed(2)}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-green-600">
                            S/ {asistencia.montoPagar?.toFixed(2) || '0.00'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          )}
        </div>
      </main>
    </div>
  );
}





