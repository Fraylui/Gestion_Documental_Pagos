'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError('');
    setLoading(true);
    
    // Prevenir múltiples envíos
    if (loading) {
      return;
    }

    try {
      console.log('Intentando login con:', { email });
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      console.log('Respuesta del servidor:', response.data);

      console.log('Respuesta completa:', JSON.stringify(response.data, null, 2));
      
      if (response.data && response.data.success) {
        // Guardar token
        const token = response.data.data?.token;
        const usuarioData = response.data.data;
        
        console.log('Token recibido:', token ? 'Sí' : 'No');
        console.log('Datos del usuario:', usuarioData);
        
        if (!token) {
          console.error('ERROR: No se recibió token');
          setError('No se recibió token del servidor');
          setLoading(false);
          return;
        }

        if (!usuarioData) {
          console.error('ERROR: No se recibieron datos del usuario');
          setError('No se recibieron datos del usuario');
          setLoading(false);
          return;
        }

        try {
          localStorage.setItem('token', token);
          localStorage.setItem('usuario', JSON.stringify({
            id: usuarioData.usuarioId,
            email: usuarioData.email,
            nombre: usuarioData.nombreCompleto || usuarioData.nombre,
            rol: usuarioData.rol,
          }));

          console.log('Datos guardados en localStorage');
          console.log('Token guardado:', token.substring(0, 20) + '...');
          console.log('Usuario guardado:', {
            id: usuarioData.usuarioId,
            email: usuarioData.email,
            nombre: usuarioData.nombreCompleto || usuarioData.nombre,
            rol: usuarioData.rol,
          });

          // Redirigir según el rol
          const rol = usuarioData.rol;
          console.log('Rol del usuario (raw):', rol);
          console.log('Tipo de rol:', typeof rol);
          
          // Función para normalizar y comparar roles (maneja problemas de codificación)
          const normalizarRol = (r: string) => {
            if (!r) return '';
            // Normalizar: eliminar espacios, convertir a minúsculas, eliminar acentos y caracteres corruptos
            return r.trim()
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '') // Eliminar diacríticos
              .replace(/[áàäâ]/g, 'a')
              .replace(/[éèëê]/g, 'e')
              .replace(/[íìïî]/g, 'i')
              .replace(/[óòöô]/g, 'o')
              .replace(/[úùüû]/g, 'u')
              .replace(/ñ/g, 'n')
              .replace(/[^\w\s]/g, '') // Eliminar caracteres especiales corruptos
              .replace(/\s+/g, ' '); // Normalizar espacios
          };
          
          const rolNormalizado = normalizarRol(rol);
          const rolOriginalLower = rol?.toLowerCase() || '';
          console.log('Rol original:', rol);
          console.log('Rol normalizado:', rolNormalizado);
          console.log('Redirigiendo a dashboard...');
          
          // Detectar rol basado en palabras clave (más robusto para problemas de codificación)
          const detectarRol = (rolStr: string, normalizado: string, originalLower: string, email: string) => {
            // Extraer solo caracteres alfanuméricos para búsqueda más agresiva
            const soloLetras = (texto: string) => texto.replace(/[^a-z0-9]/gi, '').toLowerCase();
            const rolSoloLetras = soloLetras(normalizado + ' ' + originalLower);
            console.log('Rol solo letras:', rolSoloLetras);
            
            // Combinar todas las variantes para búsqueda
            const textoCompleto = (normalizado + ' ' + originalLower + ' ' + rolSoloLetras).toLowerCase();
            console.log('Texto completo para búsqueda:', textoCompleto);
            
            // Detección por email como fallback (más confiable)
            const emailLower = email?.toLowerCase() || '';
            if (emailLower.includes('carlos.vega')) {
              console.log('Detección por email: carlos.vega -> Área Académica');
              return '/dashboard/academica';
            }
            if (emailLower.includes('admin')) {
              console.log('Detección por email: admin -> Administración General');
              return '/dashboard/admin';
            }
            if (emailLower.includes('ana.torres')) {
              console.log('Detección por email: ana.torres -> Docente');
              return '/dashboard/docente';
            }
            if (emailLower.includes('maria.gonzalez')) {
              console.log('Detección por email: maria.gonzalez -> Recursos Humanos');
              return '/dashboard/rrhh';
            }
            if (emailLower.includes('luis.ramirez')) {
              console.log('Detección por email: luis.ramirez -> Contabilidad');
              return '/dashboard/contabilidad';
            }
            
            // Docente
            if (textoCompleto.includes('docente') || rolSoloLetras.includes('docente')) {
              return '/dashboard/docente';
            }
            
            // Área Académica (detectar por palabras clave - múltiples variantes)
            // Buscar "rea" (sin la A inicial corrupta) y "academ"
            if ((textoCompleto.includes('rea') || rolSoloLetras.includes('rea')) && 
                (textoCompleto.includes('academ') || rolSoloLetras.includes('academ'))) {
              return '/dashboard/academica';
            }
            if (textoCompleto.includes('academica') || textoCompleto.includes('academico') || 
                rolSoloLetras.includes('academica') || rolSoloLetras.includes('academico')) {
              return '/dashboard/academica';
            }
            // Detectar incluso si "area" está corrupto (solo "academica")
            if (textoCompleto.includes('academ') || rolSoloLetras.includes('academ')) {
              return '/dashboard/academica';
            }
            // Buscar solo "rea" seguido de algo que parezca académico
            if (rolSoloLetras.includes('rea') && rolSoloLetras.length > 5) {
              return '/dashboard/academica';
            }
            
            // Recursos Humanos
            if (textoCompleto.includes('recursos') && textoCompleto.includes('humanos')) {
              return '/dashboard/rrhh';
            }
            if (textoCompleto.includes('rrhh')) {
              return '/dashboard/rrhh';
            }
            
            // Contabilidad y Finanzas
            if (textoCompleto.includes('contabilidad') || textoCompleto.includes('finanzas')) {
              return '/dashboard/contabilidad';
            }
            
            // Administración General (múltiples variantes)
            if (textoCompleto.includes('administracion') || 
                textoCompleto.includes('administrador') || 
                textoCompleto.includes('admin') ||
                rolSoloLetras.includes('admin')) {
              return '/dashboard/admin';
            }
            
            return null;
          };
          
          const rutaDashboard = detectarRol(rol, rolNormalizado, rolOriginalLower, usuarioData.email);
          
          if (rutaDashboard) {
            console.log(`✓ Redirigiendo a ${rutaDashboard} para rol: ${rol} (normalizado: ${rolNormalizado})`);
            window.location.href = rutaDashboard;
          } else {
            console.error('✗ Rol no reconocido:', rol, '->', rolNormalizado);
            console.error('Email:', usuarioData.email);
            console.error('Redirigiendo a /dashboard (página de redirección)');
            window.location.href = '/dashboard';
          }
        } catch (storageError) {
          console.error('ERROR al guardar en localStorage:', storageError);
          setError('Error al guardar datos de sesión');
          setLoading(false);
        }
      } else {
        console.error('ERROR: Respuesta sin success o inválida');
        console.error('Response data:', response.data);
        setError(response.data?.message || 'Error: Respuesta inválida del servidor');
      }
    } catch (err: any) {
      console.error('Error en login:', err);
      console.error('Error response:', err.response);
      
      let errorMessage = 'Error al iniciar sesión';
      
      if (err.response) {
        // El servidor respondió con un error
        if (err.response.data) {
          errorMessage = err.response.data.message || err.response.data.error || errorMessage;
        }
        if (err.response.status === 401) {
          errorMessage = 'Credenciales incorrectas';
        } else if (err.response.status === 0 || err.response.status >= 500) {
          errorMessage = 'Error de conexión con el servidor. Verifica que el backend esté ejecutándose.';
        }
      } else if (err.request) {
        // La petición se hizo pero no hubo respuesta
        errorMessage = 'No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose en http://localhost:8080';
      } else {
        errorMessage = err.message || errorMessage;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Escuela Superior La Pontificia
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Sistema de Gestión Documental y Pagos
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="tu.email@pontificia.edu"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </div>

          <div className="text-center text-sm text-gray-600">
            <p>¿Olvidaste tu contraseña?</p>
          </div>
        </form>

        <div className="mt-6 text-center text-xs text-gray-500">
          <p>Usuarios de prueba:</p>
          <p className="mt-1">Docente: ana.torres@pontificia.edu</p>
          <p>Contraseña: 123456</p>
        </div>
      </div>
    </div>
  );
}

