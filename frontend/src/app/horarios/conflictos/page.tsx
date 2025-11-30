'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Conflicto {
  horario1Id: number;
  horario1Info: string;
  horario2Id: number;
  horario2Info: string;
  tipoConflicto: string;
  descripcion: string;
}

export default function ConflictosPage() {
  const router = useRouter();
  const [conflictos, setConflictos] = useState<Conflicto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    cargarConflictos();
  }, [router]);

  const cargarConflictos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/horarios/conflictos');
      setConflictos(response.data.data || []);
    } catch (err: any) {
      console.error('Error al cargar conflictos:', err);
      setError(err.response?.data?.message || 'Error al cargar los conflictos');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8">Cargando conflictos...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">⚠️ Conflictos de Horarios</h2>
            <div className="flex gap-2">
              <button
                onClick={() => router.push('/horarios')}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
              >
                ← Volver a Horarios
              </button>
              <button
                onClick={() => router.push('/dashboard/academica')}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
              >
                ← Dashboard
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {conflictos.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow text-center">
              <div className="text-green-600 text-6xl mb-4">✓</div>
              <p className="text-xl font-semibold text-gray-700 mb-2">¡No hay conflictos!</p>
              <p className="text-gray-600">Todos los horarios están correctamente asignados.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded mb-4">
                <p className="font-semibold">Se encontraron {conflictos.length} conflicto(s) de horarios</p>
                <p className="text-sm mt-1">Revisa los detalles a continuación y resuelve los conflictos editando o eliminando los horarios afectados.</p>
              </div>

              {conflictos.map((conflicto, index) => (
                <div key={index} className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-red-600 mb-2">
                        Conflicto #{index + 1} - {conflicto.tipoConflicto === 'DOCENTE' ? 'Docente' : 'Aula'}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">{conflicto.descripcion}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      conflicto.tipoConflicto === 'DOCENTE' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {conflicto.tipoConflicto}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded border">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Horario 1:</p>
                      <p className="text-sm text-gray-600">{conflicto.horario1Info}</p>
                      <button
                        onClick={() => router.push(`/horarios?edit=${conflicto.horario1Id}`)}
                        className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Editar horario →
                      </button>
                    </div>
                    <div className="bg-gray-50 p-4 rounded border">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Horario 2:</p>
                      <p className="text-sm text-gray-600">{conflicto.horario2Info}</p>
                      <button
                        onClick={() => router.push(`/horarios?edit=${conflicto.horario2Id}`)}
                        className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Editar horario →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 text-sm text-gray-600">
            Total de conflictos detectados: {conflictos.length}
          </div>
        </div>
      </main>
    </div>
  );
}








