'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Horario {
  idHorario: number;
  docenteNombre: string;
  cursoNombre: string;
  nombreAula: string;
  periodoId?: number;
  periodoNombre?: string;
  cicloId?: number;
  cicloNombre?: string;
  diaSemana: string;
  horaInicio: string;
  horaFin: string;
  seccion?: string;
  estado: string;
}

interface Catalogo {
  id: number;
  nombre: string;
  codigo?: string;
}

export default function HorariosPage() {
  const router = useRouter();
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [horariosFiltrados, setHorariosFiltrados] = useState<Horario[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingHorario, setEditingHorario] = useState<Horario | null>(null);
  const [formData, setFormData] = useState({
    docenteId: '',
    cursoId: '',
    aulaId: '',
    periodoId: '',
    diaSemana: '',
    horaInicio: '',
    horaFin: '',
    seccion: '',
  });

  // Estados para filtros y búsqueda
  const [filtros, setFiltros] = useState({
    busqueda: '',
    periodoId: '',
    cicloNombre: '',
    estado: '',
    diaSemana: '',
    cursoId: '',
    aulaId: '',
  });

  const [catalogos, setCatalogos] = useState({
    periodos: [] as Catalogo[],
    docentes: [] as any[],
    cursos: [] as Catalogo[],
    aulas: [] as Catalogo[],
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    cargarDatos();
  }, [router]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      // Cargar horarios
      const horariosRes = await api.get('/horarios');
      const horariosData = horariosRes.data.data || [];
      setHorarios(horariosData);
      setHorariosFiltrados(horariosData);

      // Cargar catálogos
      const [periodosRes, docentesRes, cursosRes, aulasRes] = await Promise.all([
        api.get('/catalogos/periodos'),
        api.get('/catalogos/docentes'),
        api.get('/catalogos/cursos'),
        api.get('/catalogos/aulas'),
      ]);

      // Mapear los datos correctamente según las entidades del backend
      const docentesData = docentesRes.data.data || docentesRes.data || [];
      
      // Validar y limpiar datos de docentes
      const docentesLimpios = docentesData
        .filter((d: any) => {
          // Solo docentes válidos con ID
          if (!d || !d.idDocente) {
            console.warn('Docente inválido encontrado:', d);
            return false;
          }
          // Mostrar todos los docentes, no filtrar por estado
          return true;
        })
        .map((d: any) => {
          // Validar que tenga usuario
          if (!d.usuario) {
            console.warn('Docente sin usuario:', d.idDocente, d.codigoDocente);
          }
          return d;
        });
      
      console.log('Docentes procesados:', docentesLimpios.length, 'de', docentesData.length);
      console.log('Detalle de docentes:', docentesLimpios.map((d: any) => ({
        id: d.idDocente,
        codigo: d.codigoDocente,
        tieneUsuario: !!d.usuario,
        nombreUsuario: d.usuario ? `${d.usuario.nombres} ${d.usuario.apellidoPaterno}` : 'N/A',
        estado: d.estado
      })));
      
      setCatalogos({
        periodos: (periodosRes.data.data || []).map((p: any) => ({
          id: p.idPeriodo,
          nombre: p.nombre || p.nombrePeriodo, // Periodo usa 'nombre' no 'nombrePeriodo'
        })),
        docentes: docentesLimpios,
        cursos: cursosRes.data.data || [], // Ya tiene la estructura correcta
        aulas: aulasRes.data.data || [], // Ya tiene la estructura correcta
      });
      
      console.log('Catálogos cargados:', {
        periodos: periodosRes.data.data?.length || 0,
        docentes: docentesLimpios.length,
        cursos: cursosRes.data.data?.length || 0,
        aulas: aulasRes.data.data?.length || 0,
      });
      
      console.log('Docentes cargados (detalle):', docentesLimpios);
      console.log('Docentes con usuario:', docentesLimpios.filter((d: any) => d.usuario).length);
      console.log('Docentes sin usuario:', docentesLimpios.filter((d: any) => !d.usuario).length);
    } catch (error: any) {
      console.error('Error al cargar datos:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'Error al cargar los datos';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para aplicar filtros
  const aplicarFiltros = () => {
    let resultado = [...horarios];

    // Búsqueda por texto (docente o curso)
    if (filtros.busqueda.trim()) {
      const busquedaLower = filtros.busqueda.toLowerCase();
      resultado = resultado.filter(h => 
        h.docenteNombre.toLowerCase().includes(busquedaLower) ||
        h.cursoNombre.toLowerCase().includes(busquedaLower)
      );
    }

    // Filtro por período
    if (filtros.periodoId) {
      resultado = resultado.filter(h => h.periodoNombre === filtros.periodoId);
    }

    // Filtro por ciclo
    if (filtros.cicloNombre) {
      resultado = resultado.filter(h => 
        (h.cicloNombre || 'N/A') === filtros.cicloNombre
      );
    }

    // Filtro por estado
    if (filtros.estado) {
      resultado = resultado.filter(h => h.estado === filtros.estado);
    }

    // Filtro por día de la semana
    if (filtros.diaSemana) {
      resultado = resultado.filter(h => h.diaSemana === filtros.diaSemana);
    }

    // Filtro por curso
    if (filtros.cursoId) {
      resultado = resultado.filter(h => {
        const curso = catalogos.cursos.find((c: any) => c.idCurso === parseInt(filtros.cursoId));
        return curso && h.cursoNombre === curso.nombreCurso;
      });
    }

    // Filtro por aula
    if (filtros.aulaId) {
      resultado = resultado.filter(h => {
        const aula = catalogos.aulas.find((a: any) => a.idAula === parseInt(filtros.aulaId));
        return aula && h.nombreAula === aula.nombreAula;
      });
    }

    setHorariosFiltrados(resultado);
  };

  // Efecto para aplicar filtros cuando cambian
  useEffect(() => {
    aplicarFiltros();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros, horarios.length, catalogos.cursos.length, catalogos.aulas.length]);

  // Función para limpiar filtros
  const limpiarFiltros = () => {
    setFiltros({
      busqueda: '',
      periodoId: '',
      cicloNombre: '',
      estado: '',
      diaSemana: '',
      cursoId: '',
      aulaId: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingHorario) {
        await api.put(`/horarios/${editingHorario.idHorario}`, formData);
        alert('✓ Horario actualizado exitosamente');
      } else {
        await api.post('/horarios', formData);
        alert('✓ Horario creado exitosamente');
      }
      setShowModal(false);
      setEditingHorario(null);
      setFormData({
        docenteId: '',
        cursoId: '',
        aulaId: '',
        periodoId: '',
        diaSemana: '',
        horaInicio: '',
        horaFin: '',
        seccion: '',
      });
      cargarDatos();
    } catch (error: any) {
      alert(error.response?.data?.message || `Error al ${editingHorario ? 'actualizar' : 'crear'} horario`);
    }
  };

  const handleEdit = async (horario: Horario) => {
    try {
      // Cargar el horario completo desde el backend para obtener todos los IDs
      const response = await api.get(`/horarios/${horario.idHorario}`);
      const horarioCompleto = response.data.data;
      
      if (!horarioCompleto) {
        alert('No se pudo cargar la información del horario');
        return;
      }
      
      setEditingHorario(horario);
      setFormData({
        docenteId: horarioCompleto.docenteId?.toString() || '',
        cursoId: horarioCompleto.cursoId?.toString() || '',
        aulaId: horarioCompleto.aulaId?.toString() || '',
        periodoId: horarioCompleto.periodoId?.toString() || '',
        diaSemana: horarioCompleto.diaSemana || horario.diaSemana || '',
        horaInicio: horarioCompleto.horaInicio || horario.horaInicio || '',
        horaFin: horarioCompleto.horaFin || horario.horaFin || '',
        seccion: horarioCompleto.seccion || (horario as any).seccion || '',
      });
      setShowModal(true);
    } catch (error: any) {
      console.error('Error al cargar horario:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'Error al cargar los datos del horario';
      alert(errorMessage);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este horario? Esta acción no se puede deshacer.')) {
      return;
    }
    try {
      await api.delete(`/horarios/${id}`);
      alert('✓ Horario eliminado exitosamente');
      cargarDatos();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'Error al eliminar el horario';
      alert(errorMessage);
    }
  };

  const handleNew = () => {
    setEditingHorario(null);
    setFormData({
      docenteId: '',
      cursoId: '',
      aulaId: '',
      periodoId: '',
      diaSemana: '',
      horaInicio: '',
      horaFin: '',
      seccion: '',
    });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando horarios...</p>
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
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
                  <svg className="w-10 h-10 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Gestión de Horarios
                </h1>
                <p className="text-gray-600">Administra y gestiona los horarios de clases</p>
              </div>
              <button
                onClick={handleNew}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Crear Horario
              </button>
            </div>

            {/* Estadísticas Rápidas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium mb-1">Total Horarios</p>
                    <p className="text-3xl font-bold">{horariosFiltrados.length}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium mb-1">Horarios Activos</p>
                    <p className="text-3xl font-bold">{horariosFiltrados.filter(h => h.estado === 'Activo').length}</p>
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
                    <p className="text-purple-100 text-sm font-medium mb-1">Docentes con Horario</p>
                    <p className="text-3xl font-bold">{new Set(horariosFiltrados.map(h => h.docenteNombre)).size}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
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
              <button
                onClick={limpiarFiltros}
                className="text-sm text-gray-600 hover:text-gray-900 flex items-center"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Limpiar Filtros
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Búsqueda por texto */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Buscar (Docente o Curso)</label>
                <div className="relative">
                  <input
                    type="text"
                    value={filtros.busqueda}
                    onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
                    placeholder="Buscar por nombre de docente o curso..."
                    className="block w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <svg className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              {/* Filtro por Período */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Período</label>
                <select
                  value={filtros.periodoId}
                  onChange={(e) => setFiltros({ ...filtros, periodoId: e.target.value })}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los períodos</option>
                  {catalogos.periodos.map((p: any) => (
                    <option key={p.id} value={p.nombre}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              {/* Filtro por Estado */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Estado</label>
                <select
                  value={filtros.estado}
                  onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los estados</option>
                  <option value="Activo">Activo</option>
                  <option value="Cancelado">Cancelado</option>
                  <option value="Finalizado">Finalizado</option>
                </select>
              </div>

              {/* Filtro por Día */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Día de la Semana</label>
                <select
                  value={filtros.diaSemana}
                  onChange={(e) => setFiltros({ ...filtros, diaSemana: e.target.value })}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los días</option>
                  <option value="Lunes">Lunes</option>
                  <option value="Martes">Martes</option>
                  <option value="Miércoles">Miércoles</option>
                  <option value="Jueves">Jueves</option>
                  <option value="Viernes">Viernes</option>
                  <option value="Sábado">Sábado</option>
                </select>
              </div>

              {/* Filtro por Ciclo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ciclo</label>
                <select
                  value={filtros.cicloNombre}
                  onChange={(e) => setFiltros({ ...filtros, cicloNombre: e.target.value })}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los ciclos</option>
                  {Array.from(new Set(horarios.map(h => h.cicloNombre || 'N/A')))
                    .filter(c => c !== 'N/A')
                    .map(ciclo => (
                      <option key={ciclo} value={ciclo}>{ciclo}</option>
                    ))}
                  {horarios.some(h => !h.cicloNombre || h.cicloNombre === 'N/A') && (
                    <option value="N/A">Sin ciclo</option>
                  )}
                </select>
              </div>

              {/* Filtro por Curso */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Curso</label>
                <select
                  value={filtros.cursoId}
                  onChange={(e) => setFiltros({ ...filtros, cursoId: e.target.value })}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los cursos</option>
                  {catalogos.cursos.map((c: any) => (
                    <option key={c.idCurso} value={c.idCurso}>{c.nombreCurso}</option>
                  ))}
                </select>
              </div>

              {/* Filtro por Aula */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Aula</label>
                <select
                  value={filtros.aulaId}
                  onChange={(e) => setFiltros({ ...filtros, aulaId: e.target.value })}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todas las aulas</option>
                  {catalogos.aulas.map((a: any) => (
                    <option key={a.idAula} value={a.idAula}>{a.nombreAula}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Contador de resultados */}
            <div className="mt-4 text-sm text-gray-600">
              Mostrando <span className="font-semibold">{horariosFiltrados.length}</span> de <span className="font-semibold">{horarios.length}</span> horarios
            </div>
          </div>

          {/* Tabla de Horarios */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {horariosFiltrados.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No hay horarios registrados</h3>
                <p className="text-gray-500 mb-6">Comienza creando tu primer horario</p>
                <button
                  onClick={handleNew}
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg"
                >
                  Crear Primer Horario
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Docente
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Curso
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Período
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Ciclo
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Aula
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Día
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Horario
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Sección
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {horariosFiltrados.map((horario, index) => (
                      <tr 
                        key={horario.idHorario}
                        className={`hover:bg-blue-50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{horario.docenteNombre}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{horario.cursoNombre}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 font-medium">
                            {horario.periodoNombre || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-600">
                            {horario.cicloNombre || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{horario.nombreAula}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{horario.diaSemana}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-mono text-gray-900">
                            {horario.horaInicio} - {horario.horaFin}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">
                            {(horario as any).seccion || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            horario.estado === 'Activo' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {horario.estado}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEdit(horario)}
                              className="text-blue-600 hover:text-blue-900 transition-colors"
                              title="Editar"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(horario.idHorario)}
                              className="text-red-600 hover:text-red-900 transition-colors"
                              title="Eliminar"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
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

      {/* Modal Crear/Editar Horario */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={editingHorario ? "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" : "M12 4v16m8-8H4"} />
                  </svg>
                  {editingHorario ? 'Editar Horario' : 'Crear Nuevo Horario'}
                </h3>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditingHorario(null);
                  }}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Período</label>
                  <select
                    required
                    value={formData.periodoId}
                    onChange={(e) => setFormData({ ...formData, periodoId: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  >
                    <option value="">Seleccionar período...</option>
                    {catalogos.periodos.map((p: any) => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Docente</label>
                  <select
                    required
                    value={formData.docenteId}
                    onChange={(e) => setFormData({ ...formData, docenteId: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  >
                    <option value="">Seleccionar docente...</option>
                    {catalogos.docentes.length === 0 ? (
                      <option disabled>No hay docentes disponibles</option>
                    ) : (
                      catalogos.docentes.map((d: any) => {
                          let nombreCompleto = '';
                          if (d.usuario) {
                            nombreCompleto = `${d.usuario.nombres || ''} ${d.usuario.apellidoPaterno || ''} ${d.usuario.apellidoMaterno || ''}`.trim();
                          }
                          if (!nombreCompleto) {
                            nombreCompleto = d.codigoDocente || `Docente ${d.idDocente}`;
                          }
                          const estadoTexto = d.estado && d.estado !== 'Activo' ? ` [${d.estado}]` : '';
                          return (
                            <option key={d.idDocente} value={d.idDocente}>
                              {nombreCompleto} ({d.codigoDocente || 'N/A'}){estadoTexto}
                            </option>
                          );
                        })
                    )}
                  </select>
                  {catalogos.docentes.length > 0 && (
                    <p className="mt-1 text-xs text-gray-500">
                      {catalogos.docentes.length} docente(s) disponible(s)
                      {catalogos.docentes.filter((d: any) => d.estado === 'Activo').length > 0 && (
                        <span className="ml-2 text-green-600">
                          ({catalogos.docentes.filter((d: any) => d.estado === 'Activo').length} activos)
                        </span>
                      )}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Curso</label>
                  <select
                    required
                    value={formData.cursoId}
                    onChange={(e) => setFormData({ ...formData, cursoId: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  >
                    <option value="">Seleccionar curso...</option>
                    {catalogos.cursos.map((c) => (
                      <option key={c.idCurso} value={c.idCurso}>
                        {c.nombreCurso}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Aula</label>
                  <select
                    required
                    value={formData.aulaId}
                    onChange={(e) => setFormData({ ...formData, aulaId: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  >
                    <option value="">Seleccionar aula...</option>
                    {catalogos.aulas.map((a) => (
                      <option key={a.idAula} value={a.idAula}>
                        {a.nombreAula}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Día de la Semana</label>
                  <select
                    required
                    value={formData.diaSemana}
                    onChange={(e) => setFormData({ ...formData, diaSemana: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  >
                    <option value="">Seleccionar día...</option>
                    <option value="Lunes">Lunes</option>
                    <option value="Martes">Martes</option>
                    <option value="Miércoles">Miércoles</option>
                    <option value="Jueves">Jueves</option>
                    <option value="Viernes">Viernes</option>
                    <option value="Sábado">Sábado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Sección (opcional)</label>
                  <input
                    type="text"
                    value={formData.seccion}
                    onChange={(e) => setFormData({ ...formData, seccion: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    placeholder="Ej: A, B, C"
                    maxLength={10}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Hora Inicio</label>
                  <input
                    type="time"
                    required
                    value={formData.horaInicio}
                    onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Hora Fin</label>
                  <input
                    type="time"
                    required
                    value={formData.horaFin}
                    onChange={(e) => setFormData({ ...formData, horaFin: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingHorario(null);
                  }}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                >
                  {editingHorario ? 'Actualizar Horario' : 'Crear Horario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

