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

interface Horario {
  idHorario: number;
  cursoNombre: string;
  nombreAula: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
}

interface Asistencia {
  idAsistencia: number;
  horarioId: number;
  cursoNombre: string;
  nombreAula: string;
  fecha: string;
  horaEntrada: string;
  horaSalida: string;
  minutosTardanza: number;
  estado: string;
  montoPagar: number;
  horasTrabajadas?: number;
}

interface ResumenMes {
  horasTrabajadas: number;
  totalAsistencias: number;
  totalTardanzas: number;
  totalFaltas: number;
  montoEstimado: number;
  totalDescuentos: number;
}

export default function DashboardDocente() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [claseHoy, setClaseHoy] = useState<Horario | null>(null);
  const [asistenciaHoy, setAsistenciaHoy] = useState<Asistencia | null>(null);
  const [resumenMes, setResumenMes] = useState<ResumenMes>({
    horasTrabajadas: 0,
    totalAsistencias: 0,
    totalTardanzas: 0,
    totalFaltas: 0,
    montoEstimado: 0,
    totalDescuentos: 0,
  });
  const [documentosPendientes, setDocumentosPendientes] = useState(0);
  const [tramitesPendientes, setTramitesPendientes] = useState(0);
  const [boletasPendientes, setBoletasPendientes] = useState(0);
  const [totalBoletas, setTotalBoletas] = useState(0);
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
      const usuarioData = JSON.parse(localStorage.getItem('usuario') || '{}');
      const docenteId = usuarioData.id;

      // Cargar datos en paralelo
      const [horariosRes, asistenciasRes, documentosRes, tramitesRes, boletasRes] = await Promise.all([
        api.get(`/horarios?docenteId=${docenteId}`).catch(() => ({ data: { data: [] } })),
        api.get('/asistencias/mis-asistencias').catch(() => ({ data: { data: [] } })),
        api.get('/documentos/mis-documentos').catch(() => ({ data: { data: [] } })),
        api.get('/tramites?estado=En proceso').catch(() => ({ data: { data: [] } })),
        api.get('/pagos/mis-boletas').catch(() => ({ data: { data: [] } })),
      ]);

      const horarios: Horario[] = horariosRes.data.data || [];
      const asistencias: Asistencia[] = asistenciasRes.data.data || [];
      const documentos = documentosRes.data.data || [];
      const tramites = tramitesRes.data.data || [];
      const boletas = boletasRes.data.data || [];

      // Obtener día actual
      const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const diaActual = dias[new Date().getDay()];

      // Buscar clase de hoy
      const clase = horarios.find(h => h.diaSemana === diaActual);
      setClaseHoy(clase || null);

      // Si hay clase, buscar asistencia de hoy
      if (clase) {
        const hoy = new Date().toISOString().split('T')[0];
        const asistencia = asistencias.find(a => 
          a.horarioId === clase.idHorario && a.fecha === hoy
        );
        setAsistenciaHoy(asistencia || null);
      }

      // Calcular resumen del mes actual
      const ahora = new Date();
      const mesActual = ahora.getMonth();
      const anioActual = ahora.getFullYear();
      
      const asistenciasMes = asistencias.filter(a => {
        const fechaAsistencia = new Date(a.fecha);
        return fechaAsistencia.getMonth() === mesActual && 
               fechaAsistencia.getFullYear() === anioActual;
      });

      let horasTrabajadas = 0;
      let totalAsistencias = 0;
      let totalTardanzas = 0;
      let montoEstimado = 0;
      let totalDescuentos = 0;

      asistenciasMes.forEach(a => {
        if (a.horasTrabajadas) {
          horasTrabajadas += a.horasTrabajadas;
        }
        if (a.estado === 'Presente' || a.estado === 'Tardanza') {
          totalAsistencias++;
        }
        if (a.estado === 'Tardanza') {
          totalTardanzas++;
        }
        if (a.montoPagar) {
          montoEstimado += a.montoPagar;
        }
        if (a.descuento) {
          totalDescuentos += a.descuento;
        }
      });

      setResumenMes({
        horasTrabajadas: Math.round(horasTrabajadas * 100) / 100,
        totalAsistencias,
        totalTardanzas,
        totalFaltas: 0, // Se calcularía con las clases programadas
        montoEstimado: Math.round(montoEstimado * 100) / 100,
        totalDescuentos: Math.round(totalDescuentos * 100) / 100,
      });

      // Contar documentos pendientes
      let pendientes = 0;
      documentos.forEach((doc: any) => {
        const noFirmados = doc.destinatarios?.filter((d: any) => 
          d.docenteId === docenteId && d.estado !== 'Firmado'
        ).length || 0;
        pendientes += noFirmados;
      });
      setDocumentosPendientes(pendientes);

      // Contar trámites pendientes
      const tramitesPend = tramites.filter((t: any) => 
        t.docenteId === docenteId && t.estado !== 'Aprobado' && t.estado !== 'Rechazado'
      ).length;
      setTramitesPendientes(tramitesPend);

      // Contar boletas pendientes de firma
      const boletasPend = boletas.filter((b: any) => b.estado === 'EnviadaDocente').length;
      setBoletasPendientes(boletasPend);
      setTotalBoletas(boletas.length);

    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const marcarEntrada = async () => {
    if (!claseHoy) return;
    
    try {
      const response = await api.post('/asistencias/marcar-entrada', {
        horarioId: claseHoy.idHorario
      });
      
      if (response.data.success) {
        alert('✓ Entrada marcada exitosamente');
        cargarDatos();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al marcar entrada');
    }
  };

  const marcarSalida = async () => {
    if (!asistenciaHoy) return;
    
    try {
      const response = await api.post('/asistencias/marcar-salida', {
        asistenciaId: asistenciaHoy.idAsistencia
      });
      
      if (response.data.success) {
        alert('✓ Salida marcada exitosamente');
        cargarDatos();
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al marcar salida');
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
              Dashboard Docente
            </h1>
            <p className="text-gray-600">
              Bienvenido, <span className="font-semibold text-blue-600">{usuario.nombre}</span>
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card: Mi Clase de Hoy */}
            <div className={`bg-gradient-to-br ${claseHoy ? 'from-blue-500 to-blue-600' : 'from-gray-400 to-gray-500'} text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200`}>
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-blue-100 text-sm font-medium">Mi Clase de Hoy</span>
              </div>
              
              {claseHoy ? (
                <div>
                  <h3 className="text-xl font-bold mb-3">{claseHoy.cursoNombre}</h3>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-blue-100">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      <span>Aula: {claseHoy.nombreAula}</span>
                    </div>
                    <div className="flex items-center text-blue-100">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{claseHoy.horaInicio} - {claseHoy.horaFin}</span>
                    </div>
                  </div>
                  
                  {!asistenciaHoy || !asistenciaHoy.horaEntrada ? (
                    <button
                      onClick={marcarEntrada}
                      className="w-full bg-white text-blue-600 px-4 py-3 rounded-lg hover:bg-blue-50 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                    >
                      MARCAR ENTRADA
                    </button>
                  ) : !asistenciaHoy.horaSalida ? (
                    <div className="bg-white bg-opacity-20 rounded-lg p-4 mb-3">
                      <p className="text-sm mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Entrada: {asistenciaHoy.horaEntrada}
                      </p>
                      {asistenciaHoy.minutosTardanza > 0 && (
                        <p className="text-sm text-yellow-200 mb-2 flex items-center">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          Tardanza: {asistenciaHoy.minutosTardanza} min
                        </p>
                      )}
                      <button
                        onClick={marcarSalida}
                        className="w-full bg-red-500 text-white px-4 py-3 rounded-lg hover:bg-red-600 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                      >
                        MARCAR SALIDA
                      </button>
                    </div>
                  ) : (
                    <div className="bg-white bg-opacity-20 rounded-lg p-4">
                      <p className="text-sm mb-1 flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Entrada: {asistenciaHoy.horaEntrada}
                      </p>
                      <p className="text-sm mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Salida: {asistenciaHoy.horaSalida}
                      </p>
                      <p className="text-sm font-semibold">
                        Monto: S/ {asistenciaHoy.montoPagar?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-xl mb-2">No tienes clases programadas para hoy</p>
                  <p className="text-blue-100 text-sm">Descansa y disfruta tu día libre</p>
                </div>
              )}
            </div>

            {/* Card: Resumen del Mes */}
            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200 cursor-pointer"
                 onClick={() => router.push('/asistencias')}>
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-green-100 text-sm font-medium">Resumen del Mes</span>
              </div>
              <div className="space-y-3 mb-4">
                <div>
                  <p className="text-3xl font-bold mb-1">{resumenMes.horasTrabajadas}h</p>
                  <p className="text-green-100 text-sm">Horas trabajadas</p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white border-opacity-20">
                  <div>
                    <p className="text-2xl font-bold">{resumenMes.totalAsistencias}</p>
                    <p className="text-green-100 text-xs">Asistencias</p>
                  </div>
                  {resumenMes.totalTardanzas > 0 && (
                    <div>
                      <p className="text-2xl font-bold text-yellow-200">{resumenMes.totalTardanzas}</p>
                      <p className="text-green-100 text-xs">Tardanzas</p>
                    </div>
                  )}
                </div>
                <div className="pt-3 border-t border-white border-opacity-20">
                  <p className="text-2xl font-bold">S/ {resumenMes.montoEstimado.toFixed(2)}</p>
                  <p className="text-green-100 text-sm">Monto estimado</p>
                  {resumenMes.totalDescuentos > 0 && (
                    <div className="mt-2 pt-2 border-t border-white border-opacity-20">
                      <p className="text-sm text-yellow-200">Descuentos: -S/ {resumenMes.totalDescuentos.toFixed(2)}</p>
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push('/asistencias');
                }}
                className="w-full bg-white text-green-600 px-4 py-3 rounded-lg hover:bg-green-50 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
              >
                Ver Detalle
              </button>
            </div>

            {/* Card: Documentos */}
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
              <div className="flex items-center mb-4">
                <div className="bg-purple-100 p-3 rounded-lg mr-4">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">Documentos</h3>
                  {documentosPendientes > 0 && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      {documentosPendientes} pendientes
                    </span>
                  )}
                </div>
              </div>
              <p className="text-gray-600 mb-4 text-sm">Ver documentos recibidos</p>
              <button
                onClick={() => router.push('/documentos')}
                className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-3 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
              >
                Ver Documentos
              </button>
            </div>

            {/* Card: Trámites */}
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
              <div className="flex items-center mb-4">
                <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">Trámites</h3>
                  {tramitesPendientes > 0 && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      {tramitesPendientes} en proceso
                    </span>
                  )}
                </div>
              </div>
              <p className="text-gray-600 mb-4 text-sm">Gestionar mis trámites</p>
              <button
                onClick={() => router.push('/tramites')}
                className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-4 py-3 rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
              >
                Ver Trámites
              </button>
            </div>

            {/* Card: Boletas */}
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
              <div className="flex items-center mb-4">
                <div className="bg-green-100 p-3 rounded-lg mr-4">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">Mis Boletas</h3>
                  {boletasPendientes > 0 && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      {boletasPendientes} pendientes de firma
                    </span>
                  )}
                </div>
              </div>
              <p className="text-gray-600 mb-4 text-sm">
                {totalBoletas > 0 ? `${totalBoletas} boleta(s) disponible(s)` : 'Ver tus boletas de pago'}
              </p>
              <button
                onClick={() => router.push('/mis-boletas')}
                className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
              >
                Ver Mis Boletas
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
