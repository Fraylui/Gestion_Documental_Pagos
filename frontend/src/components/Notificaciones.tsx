'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';

interface Notificacion {
  idNotificacion: number;
  titulo: string;
  mensaje: string;
  tipo: string;
  leida: boolean;
  fechaEnvio: string;
}

export default function Notificaciones() {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarNotificaciones();
    const interval = setInterval(cargarNotificaciones, 30000); // Actualizar cada 30 segundos
    return () => clearInterval(interval);
  }, []);

  const cargarNotificaciones = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const [notifRes, countRes] = await Promise.all([
        api.get('/notificaciones?soloNoLeidas=true').catch(err => {
          console.error('Error al cargar notificaciones:', err);
          return { data: { data: [] } };
        }),
        api.get('/notificaciones/contar-no-leidas').catch(err => {
          console.error('Error al contar notificaciones:', err);
          return { data: { data: 0 } };
        }),
      ]);
      setNotificaciones(notifRes.data.data || []);
      setNoLeidas(countRes.data.data || 0);
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
      // No mostrar error al usuario, solo log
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

  const getTipoIcono = (tipo: string) => {
    switch (tipo) {
      case 'Urgente':
        return '🔴';
      case 'Alerta':
        return '⚠️';
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
        aria-label="Notificaciones"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {noLeidas > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        )}
      </button>

      {showDropdown && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl z-20 border border-gray-200">
            <div className="p-4 border-b bg-gradient-to-r from-blue-50 to-purple-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                Notificaciones
                {noLeidas > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {noLeidas} nueva{noLeidas > 1 ? 's' : ''}
                  </span>
                )}
              </h3>
              {noLeidas > 0 && (
                <button
                  onClick={marcarTodasComoLeidas}
                  className="text-sm text-blue-600 hover:text-blue-800 font-semibold transition-colors"
                >
                  Marcar todas
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p className="text-sm text-gray-500">Cargando notificaciones...</p>
                </div>
              ) : notificaciones.length === 0 ? (
                <div className="p-8 text-center">
                  <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <p className="text-sm text-gray-500 font-medium">No hay notificaciones</p>
                  <p className="text-xs text-gray-400 mt-1">Las notificaciones aparecerán aquí</p>
                </div>
              ) : (
                notificaciones.map((notif) => (
                  <div
                    key={notif.idNotificacion}
                    className={`p-4 border-b hover:bg-gray-50 transition-colors cursor-pointer ${
                      !notif.leida ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'
                    }`}
                    onClick={() => !notif.leida && marcarComoLeida(notif.idNotificacion)}
                  >
                    <div className="flex items-start">
                      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                        notif.tipo === 'Urgente' ? 'bg-red-100' :
                        notif.tipo === 'Alerta' ? 'bg-yellow-100' :
                        'bg-blue-100'
                      }`}>
                        <span className="text-lg">{getTipoIcono(notif.tipo)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <p className={`font-semibold text-sm ${!notif.leida ? 'text-gray-900' : 'text-gray-600'}`}>
                            {notif.titulo}
                          </p>
                          {!notif.leida && (
                            <span className="ml-2 h-2 w-2 bg-blue-500 rounded-full flex-shrink-0 mt-1"></span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1 break-words">{notif.mensaje}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(notif.fechaEnvio).toLocaleString('es-PE', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}





