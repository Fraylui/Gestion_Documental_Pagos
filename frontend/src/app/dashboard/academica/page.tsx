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

interface Resumen {
  horariosCreados: number;
  docentesConHorario: number;
  totalDocentes: number;
  conflictos: number;
  totalCursos: number;
  totalAulas: number;
  totalPeriodos: number;
  totalCarreras: number;
}

export default function DashboardAcademica() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [resumen, setResumen] = useState<Resumen | null>(null);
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
      const [horariosRes, docentesRes, conflictosRes, cursosRes, aulasRes, periodosRes, carrerasRes] = await Promise.all([
        api.get('/horarios'),
        api.get('/catalogos/docentes'),
        api.get('/horarios/conflictos').catch(() => ({ data: { data: [] } })),
        api.get('/cursos').catch(() => ({ data: { data: [] } })),
        api.get('/aulas').catch(() => ({ data: { data: [] } })),
        api.get('/periodos').catch(() => ({ data: { data: [] } })),
        api.get('/catalogos/carreras').catch(() => ({ data: { data: [] } })),
      ]);

      const horarios = horariosRes.data.data || [];
      const docentes = docentesRes.data.data || [];
      const conflictos = conflictosRes.data.data || [];
      const cursos = cursosRes.data.data || [];
      const aulas = aulasRes.data.data || [];
      const periodos = periodosRes.data.data || [];
      const carreras = carrerasRes.data.data || [];
      
      // Calcular resumen
      const docentesConHorario = new Set(horarios.map((h: any) => h.docenteId)).size;
      
      setResumen({
        horariosCreados: horarios.length,
        docentesConHorario,
        totalDocentes: docentes.length,
        conflictos: conflictos.length,
        totalCursos: cursos.length,
        totalAulas: aulas.length,
        totalPeriodos: periodos.length,
        totalCarreras: carreras.length,
      });
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const porcentajeProgreso = resumen && resumen.totalDocentes > 0 
    ? Math.round((resumen.docentesConHorario / resumen.totalDocentes) * 100) 
    : 0;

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
              Dashboard Área Académica
            </h1>
            <p className="text-gray-600">
              Bienvenido, <span className="font-semibold text-blue-600">{usuario.nombre}</span>
            </p>
          </div>
          
          {/* Resumen del Período - Cards Mejorados */}
          {resumen && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Card Horarios */}
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200 cursor-pointer"
                   onClick={() => router.push('/horarios')}>
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="text-blue-100 text-sm font-medium">Horarios</span>
                </div>
                <p className="text-3xl font-bold mb-1">{resumen.horariosCreados}</p>
                <p className="text-blue-100 text-sm">Horarios creados</p>
              </div>

              {/* Card Docentes */}
              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200 cursor-pointer"
                   onClick={() => router.push('/docentes')}>
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <span className="text-green-100 text-sm font-medium">Docentes</span>
                </div>
                <p className="text-3xl font-bold mb-1">
                  {resumen.docentesConHorario}/{resumen.totalDocentes}
                </p>
                <p className="text-green-100 text-sm">Con horario asignado</p>
              </div>

              {/* Card Conflictos */}
              <div 
                className={`p-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200 ${
                  resumen.conflictos > 0 
                    ? 'bg-gradient-to-br from-red-500 to-red-600 text-white cursor-pointer' 
                    : 'bg-gradient-to-br from-gray-400 to-gray-500 text-white'
                }`}
                onClick={() => resumen.conflictos > 0 && router.push('/horarios/conflictos')}
                title={resumen.conflictos > 0 ? "Click para ver detalles" : ""}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg ${resumen.conflictos > 0 ? 'bg-white bg-opacity-20' : 'bg-white bg-opacity-10'}`}>
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <span className={`text-sm font-medium ${resumen.conflictos > 0 ? 'text-red-100' : 'text-gray-100'}`}>
                    Conflictos
                  </span>
                </div>
                <p className="text-3xl font-bold mb-1">{resumen.conflictos}</p>
                <p className={`text-sm ${resumen.conflictos > 0 ? 'text-red-100' : 'text-gray-100'}`}>
                  {resumen.conflictos > 0 ? 'Requieren atención' : 'Sin conflictos'}
                </p>
              </div>

              {/* Card Progreso */}
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <span className="text-purple-100 text-sm font-medium">Progreso</span>
                </div>
                <p className="text-3xl font-bold mb-2">{porcentajeProgreso}%</p>
                <div className="w-full bg-white bg-opacity-20 rounded-full h-2.5">
                  <div 
                    className="bg-white h-2.5 rounded-full transition-all duration-500" 
                    style={{ width: `${porcentajeProgreso}%` }}
                  ></div>
                </div>
                <p className="text-purple-100 text-sm mt-2">Asignación de horarios</p>
              </div>
            </div>
          )}

          {/* Estadísticas Adicionales */}
          {resumen && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Estadísticas Generales
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{resumen.totalCursos}</p>
                  <p className="text-sm text-gray-600 mt-1">Cursos</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{resumen.totalAulas}</p>
                  <p className="text-sm text-gray-600 mt-1">Aulas</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">{resumen.totalPeriodos}</p>
                  <p className="text-sm text-gray-600 mt-1">Períodos</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">{resumen.totalCarreras}</p>
                  <p className="text-sm text-gray-600 mt-1">Carreras</p>
                </div>
              </div>
            </div>
          )}

          {/* Acciones Rápidas - Cards Mejorados */}
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Acciones Rápidas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Card Horarios */}
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="bg-blue-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Gestión de Horarios</h3>
                </div>
                <p className="text-gray-600 mb-4 text-sm">Crear y gestionar horarios de docentes</p>
                <button
                  onClick={() => router.push('/horarios')}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Ir a Horarios
                </button>
              </div>

              {/* Card Docentes */}
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="bg-green-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Docentes</h3>
                </div>
                <p className="text-gray-600 mb-4 text-sm">Ver lista de docentes registrados</p>
                <button
                  onClick={() => router.push('/docentes')}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Ver Docentes
                </button>
              </div>

              {/* Card Cursos */}
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="bg-purple-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Cursos</h3>
                </div>
                <p className="text-gray-600 mb-4 text-sm">Gestionar cursos y asignaciones</p>
                <button
                  onClick={() => router.push('/cursos')}
                  className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-3 rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Ver Cursos
                </button>
              </div>

              {/* Card Aulas */}
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="bg-yellow-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Aulas</h3>
                </div>
                <p className="text-gray-600 mb-4 text-sm">Gestionar aulas del sistema</p>
                <button
                  onClick={() => router.push('/aulas')}
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-4 py-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Gestionar Aulas
                </button>
              </div>

              {/* Card Períodos */}
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Períodos</h3>
                </div>
                <p className="text-gray-600 mb-4 text-sm">Gestionar períodos académicos</p>
                <button
                  onClick={() => router.push('/periodos')}
                  className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-4 py-3 rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Gestionar Períodos
                </button>
              </div>

              {/* Card Carreras */}
              <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="bg-red-100 p-3 rounded-lg mr-4">
                    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14v7" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">Carreras</h3>
                </div>
                <p className="text-gray-600 mb-4 text-sm">Gestionar carreras del sistema</p>
                <button
                  onClick={() => router.push('/carreras')}
                  className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-3 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  Gestionar Carreras
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

