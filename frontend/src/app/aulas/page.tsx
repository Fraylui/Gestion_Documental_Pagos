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

interface Aula {
  idAula: number;
  nombreAula: string;
  capacidad: number;
}

export default function AulasPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAula, setEditingAula] = useState<Aula | null>(null);
  const [formData, setFormData] = useState({
    nombreAula: '',
    capacidad: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const usuarioData = localStorage.getItem('usuario');
    
    if (!token || !usuarioData) {
      router.push('/login');
      return;
    }

    setUsuario(JSON.parse(usuarioData));
    cargarAulas();
  }, [router]);

  const cargarAulas = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Cargando aulas desde:', '/aulas');
      const response = await api.get('/aulas');
      console.log('Respuesta completa de aulas:', JSON.stringify(response.data, null, 2));
      
      if (response.data && response.data.success !== undefined) {
        setAulas(response.data.data || []);
      } else if (Array.isArray(response.data)) {
        setAulas(response.data);
      } else {
        console.warn('Estructura de respuesta inesperada:', response.data);
        setAulas([]);
      }
    } catch (err: any) {
      console.error('Error al cargar aulas:', err);
      console.error('Error completo:', err.response);
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          err.message || 
                          'Error al cargar la lista de aulas';
      setError(errorMessage);
      setAulas([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const data = {
        nombreAula: formData.nombreAula,
        capacidad: parseInt(formData.capacidad),
      };

      if (editingAula) {
        await api.put(`/aulas/${editingAula.idAula}`, data);
      } else {
        await api.post('/aulas', data);
      }

      setShowModal(false);
      setEditingAula(null);
      setFormData({ nombreAula: '', capacidad: '' });
      cargarAulas();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar el aula');
    }
  };

  const handleEdit = (aula: Aula) => {
    setEditingAula(aula);
    setFormData({
      nombreAula: aula.nombreAula,
      capacidad: aula.capacidad.toString(),
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este aula?')) {
      return;
    }

    try {
      await api.delete(`/aulas/${id}`);
      cargarAulas();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar el aula');
    }
  };

  const handleNew = () => {
    setEditingAula(null);
    setFormData({ nombreAula: '', capacidad: '' });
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
            <h2 className="text-2xl font-bold">🏫 Gestión de Aulas</h2>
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
                + Nueva Aula
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Cargando aulas...</p>
            </div>
          ) : aulas.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow text-center">
              <p className="text-gray-600 mb-4">No hay aulas registradas</p>
              <button
                onClick={handleNew}
                className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Crear Primera Aula
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nombre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Capacidad
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {aulas.map((aula) => (
                      <tr key={aula.idAula} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {aula.nombreAula}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {aula.capacidad} estudiantes
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleEdit(aula)}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(aula.idAula)}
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
            Total de aulas: {aulas.length}
          </div>
        </div>
      </main>

      {/* Modal Crear/Editar Aula */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold mb-4">
              {editingAula ? 'Editar Aula' : 'Crear Nueva Aula'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nombre del Aula</label>
                  <input
                    type="text"
                    required
                    value={formData.nombreAula}
                    onChange={(e) => setFormData({ ...formData, nombreAula: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Aula 101"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Capacidad</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.capacidad}
                    onChange={(e) => setFormData({ ...formData, capacidad: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: 40"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingAula(null);
                    setFormData({ nombreAula: '', capacidad: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-700"
                >
                  {editingAula ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

