'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

interface Notificacion {
  idNotificacion: number;
  titulo: string;
  mensaje: string;
  tipo: string;
  leida: boolean;
  fechaEnvio: string;
  fechaLectura: string | null;
}

export default function NotificacionesPage() {
  const router = useRouter();
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    cargarNotificaciones();
  }, [router]);

  const cargarNotificaciones = async () => {
    try {
      const response = await api.get('/notificaciones');
      setNotificaciones(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const marcarComoLeida = async (id: number) => {
    try {
      await api.post(`/notificaciones/${id}/marcar-leida`);
      cargarNotificaciones();
    } catch (error) {
      console.error('Error al marcar como leída:', error);
    }
  };

  const marcarTodasComoLeidas = async () => {
    try {
      await api.post('/notificaciones/marcar-todas-leidas');
      cargarNotificaciones();
    } catch (error) {
      console.error('Error al marcar todas como leídas:', error);
    }
  };

  const getTipoBadge = (tipo: string) => {
    const badges: { [key: string]: string } = {
      'Info': 'bg-blue-100 text-blue-800',
      'Alerta': 'bg-yellow-100 text-yellow-800',
      'Urgente': 'bg-red-100 text-red-800',
    };
    return badges[tipo] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="p-8">Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold">Notificaciones</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/dashboard/docente')}
                className="text-gray-700 hover:text-gray-900"
              >
                ← Volver
              </button>
              {notificaciones.filter(n => !n.leida).length > 0 && (
                <button
                  onClick={marcarTodasComoLeidas}
                  className="bg-primary text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Marcar todas como leídas
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {notificaciones.length === 0 ? (
            <div className="bg-white p-8 rounded-lg shadow text-center">
              <p className="text-gray-500">No tienes notificaciones</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notificaciones.map((notif) => (
                <div
                  key={notif.idNotificacion}
                  className={`bg-white p-6 rounded-lg shadow ${
                    !notif.leida ? 'border-l-4 border-blue-500' : ''
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className={`text-lg font-semibold ${!notif.leida ? 'text-gray-900' : 'text-gray-600'}`}>
                          {notif.titulo}
                        </h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${getTipoBadge(notif.tipo)}`}>
                          {notif.tipo}
                        </span>
                        {!notif.leida && (
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                            Nueva
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 mb-2">{notif.mensaje}</p>
                      <p className="text-sm text-gray-400">
                        {new Date(notif.fechaEnvio).toLocaleString('es-PE')}
                      </p>
                    </div>
                    {!notif.leida && (
                      <button
                        onClick={() => marcarComoLeida(notif.idNotificacion)}
                        className="ml-4 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                      >
                        Marcar como leída
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}








