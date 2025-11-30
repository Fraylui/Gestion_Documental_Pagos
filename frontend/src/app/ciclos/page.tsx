'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Ciclo {
  idCiclo: number;
  nombre: string;
  descripcion?: string;
  duracionAnios: number;
  orden: number;
  estado: string;
  carrera: {
    idCarrera: number;
    nombreCarrera: string;
  };
}

interface Carrera {
  idCarrera: number;
  nombreCarrera: string;
}

export default function CiclosPage() {
  const router = useRouter();
  const [ciclos, setCiclos] = useState<Ciclo[]>([]);
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCiclo, setCurrentCiclo] = useState<Ciclo | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    duracionAnios: '',
    orden: '',
    carreraId: '',
    estado: 'Activo',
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
      setError('');
      console.log('Cargando ciclos y carreras...');
      const [ciclosRes, carrerasRes] = await Promise.all([
        api.get('/ciclos'),
        api.get('/catalogos/carreras'),
      ]);
      console.log('Respuesta completa de ciclos:', JSON.stringify(ciclosRes.data, null, 2));
      console.log('Respuesta completa de carreras:', JSON.stringify(carrerasRes.data, null, 2));
      
      // Manejar diferentes estructuras de respuesta para ciclos
      if (ciclosRes.data && ciclosRes.data.success !== undefined) {
        setCiclos(ciclosRes.data.data || []);
      } else if (Array.isArray(ciclosRes.data)) {
        setCiclos(ciclosRes.data);
      } else {
        console.warn('Estructura de respuesta inesperada para ciclos:', ciclosRes.data);
        setCiclos([]);
      }
      
      // Manejar diferentes estructuras de respuesta para carreras
      if (carrerasRes.data && carrerasRes.data.success !== undefined) {
        setCarreras(carrerasRes.data.data || []);
      } else if (Array.isArray(carrerasRes.data)) {
        setCarreras(carrerasRes.data);
      } else {
        console.warn('Estructura de respuesta inesperada para carreras:', carrerasRes.data);
        setCarreras([]);
      }
    } catch (err: any) {
      console.error('Error al cargar datos:', err);
      console.error('Error completo:', err.response);
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          err.message || 
                          'Error al cargar la lista de ciclos';
      setError(errorMessage);
      setCiclos([]);
      setCarreras([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const data = {
        nombre: formData.nombre,
        descripcion: formData.descripcion || null,
        duracionAnios: parseInt(formData.duracionAnios),
        orden: parseInt(formData.orden),
        carreraId: parseInt(formData.carreraId),
        estado: formData.estado,
      };

      if (isEditing && currentCiclo) {
        await api.put(`/ciclos/${currentCiclo.idCiclo}`, data);
      } else {
        await api.post('/ciclos', data);
      }

      setShowModal(false);
      resetForm();
      cargarDatos();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar el ciclo');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este ciclo? No se puede eliminar si tiene cursos asignados.')) {
      return;
    }

    try {
      await api.delete(`/ciclos/${id}`);
      cargarDatos();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar el ciclo');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setCurrentCiclo(null);
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (ciclo: Ciclo) => {
    setIsEditing(true);
    setCurrentCiclo(ciclo);
    setFormData({
      nombre: ciclo.nombre,
      descripcion: ciclo.descripcion || '',
      duracionAnios: ciclo.duracionAnios.toString(),
      orden: ciclo.orden.toString(),
      carreraId: ciclo.carrera?.idCarrera?.toString() || '',
      estado: ciclo.estado,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      duracionAnios: '',
      orden: '',
      carreraId: '',
      estado: 'Activo',
    });
  };

  if (loading) {
    return <div className="p-8">Cargando ciclos...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">🔄 Gestión de Ciclos Académicos</h2>
            <div className="flex gap-2">
              <button
                onClick={() => router.push('/dashboard/academica')}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
              >
                ← Volver
              </button>
              <button
                onClick={openCreateModal}
                className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                + Nuevo Ciclo
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {ciclos.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow text-center">
              <p className="text-gray-600">No hay ciclos registrados</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Orden
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nombre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Carrera
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Duración
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Descripción
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {ciclos.map((ciclo) => (
                      <tr key={ciclo.idCiclo} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {ciclo.orden}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {ciclo.nombre}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {ciclo.carrera?.nombreCarrera || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {ciclo.duracionAnios} {ciclo.duracionAnios === 1 ? 'año' : 'años'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {ciclo.descripcion || 'Sin descripción'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            ciclo.estado === 'Activo' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {ciclo.estado}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => openEditModal(ciclo)}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(ciclo.idCiclo)}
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
            Total de ciclos: {ciclos.length}
          </div>
        </div>
      </main>

      {/* Modal Crear/Editar Ciclo */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold mb-4">
              {isEditing ? 'Editar Ciclo' : 'Crear Nuevo Ciclo'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Carrera *</label>
                  <select
                    required
                    value={formData.carreraId}
                    onChange={(e) => setFormData({ ...formData, carreraId: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    disabled={isEditing}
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
                  <label className="block text-sm font-medium text-gray-700">Nombre del Ciclo *</label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Ciclo I, Ciclo Básico"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Orden *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.orden}
                    onChange={(e) => setFormData({ ...formData, orden: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: 1, 2, 3..."
                  />
                  <p className="mt-1 text-xs text-gray-500">Orden del ciclo en la carrera (1, 2, 3...)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Duración en Años *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.duracionAnios}
                    onChange={(e) => setFormData({ ...formData, duracionAnios: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: 2, 3, 10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Descripción</label>
                  <textarea
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Descripción opcional del ciclo"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Estado</label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-700"
                >
                  {isEditing ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

