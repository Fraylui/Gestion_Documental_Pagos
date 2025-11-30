'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    // Obtener el rol del usuario desde localStorage
    const usuarioData = localStorage.getItem('usuario');
    
    // Función para normalizar roles
    const normalizarRol = (r: string) => {
      if (!r) return '';
      return r.trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[áàäâ]/g, 'a')
        .replace(/[éèëê]/g, 'e')
        .replace(/[íìïî]/g, 'i')
        .replace(/[óòöô]/g, 'o')
        .replace(/[úùüû]/g, 'u')
        .replace(/ñ/g, 'n')
        .replace(/[^\w\s]/g, '') // Eliminar caracteres especiales corruptos
        .replace(/\s+/g, ' ');
    };
    
    // Función para detectar ruta según rol
    const detectarRuta = (rol: string) => {
      const normalizado = normalizarRol(rol);
      const originalLower = rol?.toLowerCase() || '';
      const textoCompleto = (normalizado + ' ' + originalLower).toLowerCase();
      
      if (textoCompleto.includes('docente')) return '/dashboard/docente';
      if ((textoCompleto.includes('area') && textoCompleto.includes('academica')) || 
          textoCompleto.includes('academica') || 
          textoCompleto.includes('academico') ||
          textoCompleto.includes('academ')) return '/dashboard/academica';
      if ((textoCompleto.includes('recursos') && textoCompleto.includes('humanos')) || 
          textoCompleto.includes('rrhh')) return '/dashboard/rrhh';
      if (textoCompleto.includes('contabilidad') || textoCompleto.includes('finanzas')) return '/dashboard/contabilidad';
      if (textoCompleto.includes('administracion') || 
          textoCompleto.includes('administrador') || 
          textoCompleto.includes('admin')) return '/dashboard/admin';
      
      return null;
    };
    
    if (usuarioData) {
      try {
        const usuario = JSON.parse(usuarioData);
        const rol = usuario.rol;
        const ruta = detectarRuta(rol);
        
        if (ruta) {
          router.replace(ruta);
        } else {
          console.warn('Rol no reconocido en dashboard fallback:', rol);
          router.replace('/login');
        }
      } catch (error) {
        console.error('Error al parsear datos del usuario:', error);
        router.replace('/login');
      }
    } else {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirigiendo...</p>
      </div>
    </div>
  );
}

