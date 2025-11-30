'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Carrera {
  idCarrera: number;
  nombreCarrera: string;
  codigo: string;
}

export default function CarrerasPage() {
  const router = useRouter();
  const [carreras, setCarreras] = useState<Carrera[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCarrera, setCurrentCarrera] = useState<Carrera | null>(null);
  const [formData, setFormData] = useState({
    nombreCarrera: '',
    codigo: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    cargarCarreras();
  }, [router]);

  const cargarCarreras = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Cargando carreras desde:', '/carreras');
      const response = await api.get('/carreras');
      console.log('Respuesta completa de carreras:', JSON.stringify(response.data, null, 2));
      
      // Manejar diferentes estructuras de respuesta
      if (response.data && response.data.success !== undefined) {
        // Estructura ApiResponse: { success: true, message: "...", data: [...] }
        setCarreras(response.data.data || []);
      } else if (Array.isArray(response.data)) {
        // Si la respuesta es directamente un array
        setCarreras(response.data);
      } else {
        console.warn('Estructura de respuesta inesperada:', response.data);
        setCarreras([]);
      }
    } catch (err: any) {
      console.error('Error al cargar carreras:', err);
      console.error('Error completo:', err.response);
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          err.message || 
                          'Error al cargar la lista de carreras';
      setError(errorMessage);
      setCarreras([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (isEditing && currentCarrera) {
        await api.put(`/carreras/${currentCarrera.idCarrera}`, formData);
      } else {
        await api.post('/carreras', formData);
      }

      setShowModal(false);
      resetForm();
      cargarCarreras();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar la carrera');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta carrera? No se puede eliminar si tiene cursos asignados.')) {
      return;
    }

    try {
      await api.delete(`/carreras/${id}`);
      cargarCarreras();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar la carrera');
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setCurrentCarrera(null);
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (carrera: Carrera) => {
    setIsEditing(true);
    setCurrentCarrera(carrera);
    setFormData({
      nombreCarrera: carrera.nombreCarrera,
      codigo: carrera.codigo,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ nombreCarrera: '', codigo: '' });
  };

  if (loading) {
    return <div className="p-8">Cargando carreras...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">🎓 Gestión de Carreras</h2>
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
                + Nueva Carrera
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {carreras.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow text-center">
              <p className="text-gray-600">No hay carreras registradas</p>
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
                        Nombre de la Carrera
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {carreras.map((carrera) => (
                      <tr key={carrera.idCarrera} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {carrera.codigo}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {carrera.nombreCarrera}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => openEditModal(carrera)}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(carrera.idCarrera)}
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
            Total de carreras: {carreras.length}
          </div>
        </div>
      </main>

      {/* Modal Crear/Editar Carrera */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold mb-4">
              {isEditing ? 'Editar Carrera' : 'Crear Nueva Carrera'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Código de la Carrera *</label>
                  <input
                    type="text"
                    required
                    value={formData.codigo}
                    onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: ING001, ADM001"
                    maxLength={20}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Nombre de la Carrera *</label>
                  <input
                    type="text"
                    required
                    value={formData.nombreCarrera}
                    onChange={(e) => setFormData({ ...formData, nombreCarrera: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Ingeniería de Sistemas"
                  />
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

