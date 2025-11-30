'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Notificaciones from './Notificaciones';

interface Usuario {
  id: number;
  email: string;
  nombre: string;
  rol: string;
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    const usuarioData = localStorage.getItem('usuario');
    if (usuarioData) {
      setUsuario(JSON.parse(usuarioData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    router.push('/login');
  };

  const getDashboardPath = () => {
    if (!usuario) return '/dashboard';
    const rol = usuario.rol;
    if (rol === 'Docente') return '/dashboard/docente';
    if (rol === 'Área Académica') return '/dashboard/academica';
    if (rol === 'Recursos Humanos') return '/dashboard/rrhh';
    if (rol === 'Contabilidad y Finanzas') return '/dashboard/contabilidad';
    if (rol === 'Administración General') return '/dashboard/admin';
    return '/dashboard';
  };

  const getMenuItems = () => {
    if (!usuario) return [];
    const rol = usuario.rol;

    const items: { label: string; path: string; icon: string }[] = [];

    if (rol === 'Docente') {
      items.push(
        { label: 'Mi Clase Hoy', path: '/dashboard/docente', icon: '📅' },
        { label: 'Mis Asistencias', path: '/asistencias', icon: '✅' },
        { label: 'Mis Boletas', path: '/mis-boletas', icon: '💰' },
        { label: 'Mis Documentos', path: '/documentos', icon: '📄' },
        { label: 'Mis Trámites', path: '/tramites', icon: '📋' }
      );
    } else if (rol === 'Área Académica') {
      items.push(
        { label: 'Dashboard', path: '/dashboard/academica', icon: '🏠' },
        { label: 'Horarios', path: '/horarios', icon: '📅' },
        { label: 'Asistencias', path: '/asistencias-todas', icon: '✅' }
      );
    } else if (rol === 'Recursos Humanos') {
      items.push(
        { label: 'Dashboard', path: '/dashboard/rrhh', icon: '🏠' },
        { label: 'Boletas Recibidas', path: '/boletas-rrhh', icon: '💰' },
        { label: 'Gestión Documentos', path: '/documentos-gestion', icon: '📄' },
        { label: 'Trámites', path: '/tramites-rrhh', icon: '📋' }
      );
    } else if (rol === 'Contabilidad y Finanzas') {
      items.push(
        { label: 'Dashboard', path: '/dashboard/contabilidad', icon: '🏠' },
        { label: 'Gestión de Pagos', path: '/pagos', icon: '💰' },
        { label: 'Reportes Financieros', path: '/reportes', icon: '📊' }
      );
    } else if (rol === 'Administración General') {
      items.push(
        { label: 'Dashboard', path: '/dashboard/admin', icon: '🏠' },
        { label: 'Horarios', path: '/horarios', icon: '📅' },
        { label: 'Asistencias', path: '/asistencias-todas', icon: '✅' },
        { label: 'Pagos', path: '/pagos', icon: '💰' },
        { label: 'Documentos', path: '/documentos', icon: '📄' },
        { label: 'Trámites', path: '/tramites-rrhh', icon: '📋' },
        { label: 'Auditoría', path: '/auditoria', icon: '📊' },
        { label: 'Reportes', path: '/reportes', icon: '📈' }
      );
    }

    return items;
  };

  if (!usuario) return null;

  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push(getDashboardPath())}
              className="text-xl font-bold text-primary hover:text-blue-700"
            >
              Sistema de Gestión
            </button>
            <div className="hidden md:flex space-x-1">
              {getMenuItems().map((item) => (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    pathname === item.path
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-1">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Notificaciones />
            <span className="text-gray-700 hidden sm:block">{usuario.nombre}</span>
            <span className="text-gray-500 text-sm hidden md:block">({usuario.rol})</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 text-sm"
            >
              Salir
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}



