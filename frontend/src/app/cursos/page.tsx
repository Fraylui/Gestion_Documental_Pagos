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

interface Curso {
  idCurso: number;
  nombreCurso: string;
  codigoCurso: string;
  creditos: number;
  carrera: {
    idCarrera: number;
    nombreCarrera: string;
    codigo: string;
  };
  ciclo?: {
    idCiclo: number;
    nombre: string;
    duracionAnios: number;
    orden: number;
  };
}

export default function CursosPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carreras, setCarreras] = useState<any[]>([]);
  const [ciclos, setCiclos] = useState<any[]>([]);
  const [carreraFiltro, setCarreraFiltro] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCurso, setEditingCurso] = useState<Curso | null>(null);
  const [formData, setFormData] = useState({
    nombreCurso: '',
    codigoCurso: '',
    carreraId: '',
    creditos: '',
    cicloId: '',
  });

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
      setLoading(true);
      setError('');
      const [cursosRes, carrerasRes] = await Promise.all([
        api.get('/cursos'),
        api.get('/catalogos/carreras'),
      ]);
      console.log('Cursos recibidos:', JSON.stringify(cursosRes.data, null, 2));
      setCursos(cursosRes.data.data || []);
      setCarreras(carrerasRes.data.data || []);
    } catch (err: any) {
      console.error('Error al cargar datos:', err);
      console.error('Error completo:', err.response);
      setError(err.response?.data?.message || 'Error al cargar la lista de cursos');
    } finally {
      setLoading(false);
    }
  };

  const cargarCiclos = async (carreraId: number | null) => {
    try {
      if (carreraId) {
        console.log('🔍 Cargando ciclos para carrera ID:', carreraId);
        const response = await api.get(`/catalogos/ciclos?carreraId=${carreraId}`);
        console.log('📦 Respuesta completa de ciclos:', JSON.stringify(response.data, null, 2));
        
        const todosLosCiclos = response.data.data || [];
        console.log('📊 Total de ciclos recibidos:', todosLosCiclos.length);
        console.log('📋 Ciclos recibidos:', todosLosCiclos);
        
        // Filtrar solo ciclos con orden del 1 al 10
        const ciclosFiltrados = todosLosCiclos.filter((ciclo: any) => {
          const orden = ciclo.orden || 0;
          const cumple = orden >= 1 && orden <= 10;
          console.log(`  - Ciclo "${ciclo.nombre}" orden ${orden}: ${cumple ? '✓' : '✗'}`);
          return cumple;
        });
        
        // Ordenar por orden ascendente
        ciclosFiltrados.sort((a: any, b: any) => (a.orden || 0) - (b.orden || 0));
        
        console.log(`✅ Ciclos filtrados (orden 1-10):`, ciclosFiltrados.length);
        console.log('📝 Ciclos que se mostrarán:', ciclosFiltrados);
        
        setCiclos(ciclosFiltrados);
        
        if (ciclosFiltrados.length === 0 && todosLosCiclos.length > 0) {
          console.warn('⚠️ Hay ciclos pero ninguno está en el rango 1-10');
        } else if (todosLosCiclos.length === 0) {
          console.warn('⚠️ No se encontraron ciclos para esta carrera');
        }
      } else {
        console.log('❌ No hay carrera seleccionada, limpiando ciclos');
        setCiclos([]);
      }
    } catch (err: any) {
      console.error('❌ Error al cargar ciclos:', err);
      console.error('❌ Error completo:', err.response);
      console.error('❌ URL intentada:', `/catalogos/ciclos?carreraId=${carreraId}`);
      setCiclos([]);
    }
  };

  const filtrarPorCarrera = async (carreraId: number | null) => {
    try {
      setLoading(true);
      setCarreraFiltro(carreraId);
      const url = carreraId 
        ? `/cursos?carreraId=${carreraId}`
        : '/cursos';
      const response = await api.get(url);
      setCursos(response.data.data || []);
    } catch (err: any) {
      console.error('Error al filtrar cursos:', err);
      setError(err.response?.data?.message || 'Error al filtrar cursos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const data = {
        nombreCurso: formData.nombreCurso,
        codigoCurso: formData.codigoCurso,
        carreraId: parseInt(formData.carreraId),
        creditos: parseInt(formData.creditos),
        cicloId: formData.cicloId ? parseInt(formData.cicloId) : null,
      };

      if (editingCurso) {
        await api.put(`/cursos/${editingCurso.idCurso}`, data);
      } else {
        await api.post('/cursos', data);
      }

      setShowModal(false);
      setEditingCurso(null);
      setFormData({ nombreCurso: '', codigoCurso: '', carreraId: '', creditos: '', cicloId: '' });
      setCiclos([]);
      cargarDatos();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar el curso');
    }
  };

  const handleEdit = async (curso: Curso) => {
    setEditingCurso(curso);
    const carreraId = curso.carrera?.idCarrera;
    setFormData({
      nombreCurso: curso.nombreCurso,
      codigoCurso: curso.codigoCurso,
      carreraId: carreraId?.toString() || '',
      creditos: curso.creditos.toString(),
      cicloId: curso.ciclo?.idCiclo?.toString() || '',
    });
    if (carreraId) {
      await cargarCiclos(carreraId);
    }
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este curso?')) {
      return;
    }

    try {
      await api.delete(`/cursos/${id}`);
      cargarDatos();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar el curso');
    }
  };

  const handleNew = () => {
    setEditingCurso(null);
    setFormData({ nombreCurso: '', codigoCurso: '', carreraId: '', creditos: '', cicloId: '' });
    setCiclos([]);
    setShowModal(true);
  };

  if (loading && !usuario) {
    return <div className="p-8">Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">📚 Gestión de Cursos</h2>
            <div className="flex gap-2">
              <button
                onClick={() => router.back()}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Volver
              </button>
              <button
                onClick={handleNew}
                className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                + Nuevo Curso
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {/* Filtro por carrera */}
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filtrar por Carrera:
            </label>
            <select
              value={carreraFiltro || ''}
              onChange={(e) => filtrarPorCarrera(e.target.value ? parseInt(e.target.value) : null)}
              className="block w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Todas las carreras</option>
              {carreras.map((carrera) => (
                <option key={carrera.idCarrera} value={carrera.idCarrera}>
                  {carrera.nombreCarrera}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Cargando cursos...</p>
            </div>
          ) : cursos.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow text-center">
              <p className="text-gray-600">
                {carreraFiltro ? 'No hay cursos para esta carrera' : 'No hay cursos registrados'}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Código
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nombre del Curso
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Carrera
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Créditos
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ciclo
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {cursos.map((curso) => (
                      <tr key={curso.idCurso} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {curso.codigoCurso}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {curso.nombreCurso}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {curso.carrera?.nombreCarrera || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {curso.creditos}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {curso.ciclo ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {curso.ciclo.nombre}
                              {curso.ciclo.orden && ` (Orden: ${curso.ciclo.orden})`}
                            </span>
                          ) : (
                            <span className="text-gray-400 italic">Sin ciclo</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleEdit(curso)}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(curso.idCurso)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-4 text-sm text-gray-600">
            Total de cursos: {cursos.length}
            {carreraFiltro && ` (filtrado por: ${carreras.find(c => c.idCarrera === carreraFiltro)?.nombreCarrera})`}
          </div>
        </div>
      </main>

      {/* Modal Crear/Editar Curso */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold mb-4">
              {editingCurso ? 'Editar Curso' : 'Crear Nuevo Curso'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Código del Curso</label>
                  <input
                    type="text"
                    required
                    value={formData.codigoCurso}
                    onChange={(e) => setFormData({ ...formData, codigoCurso: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: SIS101"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Nombre del Curso</label>
                  <input
                    type="text"
                    required
                    value={formData.nombreCurso}
                    onChange={(e) => setFormData({ ...formData, nombreCurso: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Programación I"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Carrera</label>
                  <select
                    required
                    value={formData.carreraId}
                    onChange={async (e) => {
                      const carreraId = e.target.value ? parseInt(e.target.value) : null;
                      setFormData({ ...formData, carreraId: e.target.value, cicloId: '' });
                      await cargarCiclos(carreraId);
                    }}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Seleccionar carrera...</option>
                    {carreras.map((carrera) => (
                      <option key={carrera.idCarrera} value={carrera.idCarrera}>
                        {carrera.nombreCarrera}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Ciclo <span className="text-gray-500 font-normal">(opcional)</span>
                  </label>
                  <select
                    value={formData.cicloId}
                    onChange={(e) => setFormData({ ...formData, cicloId: e.target.value })}
                    className={`mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                      !formData.carreraId ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
                    }`}
                    disabled={!formData.carreraId}
                  >
                    <option value="">
                      {!formData.carreraId 
                        ? 'Primero selecciona una carrera' 
                        : ciclos.length === 0 
                          ? 'No hay ciclos disponibles para esta carrera' 
                          : 'Seleccionar ciclo...'}
                    </option>
                    {ciclos
                      .filter((ciclo) => {
                        const orden = ciclo.orden || 0;
                        return orden >= 1 && orden <= 10;
                      })
                      .sort((a, b) => (a.orden || 0) - (b.orden || 0))
                      .map((ciclo) => (
                        <option key={ciclo.idCiclo} value={ciclo.idCiclo}>
                          Ciclo {ciclo.orden || 'N/A'} - {ciclo.nombre} ({ciclo.duracionAnios} año{ciclo.duracionAnios !== 1 ? 's' : ''})
                        </option>
                      ))}
                  </select>
                  {formData.carreraId && ciclos.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      ⚠️ No hay ciclos registrados (orden 1-10) para esta carrera. Puedes crear el curso sin ciclo o agregar ciclos primero.
                    </p>
                  )}
                  {formData.carreraId && ciclos.length > 0 && (
                    <p className="mt-1 text-xs text-gray-500">
                      {ciclos.length} ciclo{ciclos.length !== 1 ? 's' : ''} disponible{ciclos.length !== 1 ? 's' : ''} (orden 1-10) para esta carrera
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Créditos</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.creditos}
                    onChange={(e) => setFormData({ ...formData, creditos: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: 4"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingCurso(null);
                    setFormData({ nombreCurso: '', codigoCurso: '', carreraId: '', creditos: '', cicloId: '' });
      setCiclos([]);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-700"
                >
                  {editingCurso ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

