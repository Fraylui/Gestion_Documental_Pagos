'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Boleta {
  idBoleta: number;
  docenteNombre: string;
  codigoDocente: string;
  mes: string;
  anio: number;
  totalHoras: number;
  totalClases: number;
  totalAsistencias: number;
  totalTardanzas: number;
  totalFaltas: number;
  subtotal: number;
  descuentos: number;
  totalNeto: number;
  estado: string;
  observaciones?: string | null;
  fechaGeneracion?: string;
}

interface Catalogo {
  id: number;
  nombre: string;
}

export default function PagosPage() {
  const router = useRouter();
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [boletasFiltradas, setBoletasFiltradas] = useState<Boleta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showModalEditar, setShowModalEditar] = useState(false);
  const [boletaEditar, setBoletaEditar] = useState<Boleta | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroFechaInicio, setFiltroFechaInicio] = useState('');
  const [filtroFechaFin, setFiltroFechaFin] = useState('');
  const [formData, setFormData] = useState({
    docenteId: '',
    periodoId: '',
    mes: '',
    anio: new Date().getFullYear(),
  });
  const [formDataEditar, setFormDataEditar] = useState({
    subtotal: 0,
    descuentos: 0,
    totalNeto: 0,
    observaciones: '',
  });

  const [catalogos, setCatalogos] = useState({
    periodos: [] as Catalogo[],
    docentes: [] as any[],
  });

  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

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
      const [boletasRes, periodosRes, docentesRes] = await Promise.all([
        api.get('/pagos/boletas'),
        api.get('/catalogos/periodos'),
        api.get('/catalogos/docentes'),
      ]);

      const boletasData = boletasRes.data.data || [];
      setBoletas(boletasData);
      setBoletasFiltradas(boletasData);
      
      // Mapear períodos para usar idPeriodo como id
      const periodosMapeados = (periodosRes.data.data || []).map((p: any) => ({
        id: p.idPeriodo || p.id,
        nombre: p.nombre || p.nombrePeriodo,
      }));
      
      console.log('Períodos cargados:', periodosMapeados);
      
      if (periodosMapeados.length === 0) {
        console.warn('No se encontraron períodos en la base de datos');
      }
      
      setCatalogos({
        periodos: periodosMapeados,
        docentes: docentesRes.data.data || [],
      });
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los catálogos. Por favor, recarga la página.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtradas = boletas;

    // Filtro por búsqueda
    if (searchTerm) {
      filtradas = filtradas.filter(b =>
        b.docenteNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.mes.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.codigoDocente.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro por estado
    if (filtroEstado) {
      filtradas = filtradas.filter(b => b.estado === filtroEstado);
    }

    // Filtro por fecha
    if (filtroFechaInicio) {
      const fechaInicio = new Date(filtroFechaInicio);
      filtradas = filtradas.filter(b => {
        const fechaBoleta = new Date(b.anio, obtenerNumeroMes(b.mes) - 1, 1);
        return fechaBoleta >= fechaInicio;
      });
    }

    if (filtroFechaFin) {
      const fechaFin = new Date(filtroFechaFin);
      filtradas = filtradas.filter(b => {
        const fechaBoleta = new Date(b.anio, obtenerNumeroMes(b.mes) - 1, 1);
        return fechaBoleta <= fechaFin;
      });
    }

    setBoletasFiltradas(filtradas);
  }, [searchTerm, filtroEstado, filtroFechaInicio, filtroFechaFin, boletas]);

  const obtenerNumeroMes = (mes: string): number => {
    const meses: { [key: string]: number } = {
      'Enero': 1, 'Febrero': 2, 'Marzo': 3, 'Abril': 4, 'Mayo': 5, 'Junio': 6,
      'Julio': 7, 'Agosto': 8, 'Septiembre': 9, 'Octubre': 10, 'Noviembre': 11, 'Diciembre': 12
    };
    return meses[mes] || 1;
  };

  const handleGenerarBoleta = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Validar que los campos requeridos estén llenos
      if (!formData.docenteId || !formData.periodoId || !formData.mes || !formData.anio) {
        alert('Por favor, complete todos los campos');
        return;
      }

      // Convertir los IDs a números antes de enviar
      const docenteId = parseInt(formData.docenteId);
      const periodoId = parseInt(formData.periodoId);
      const anio = typeof formData.anio === 'number' ? formData.anio : parseInt(formData.anio.toString());

      // Validar que las conversiones sean exitosas
      if (isNaN(docenteId) || isNaN(periodoId) || isNaN(anio)) {
        alert('Error: Los valores seleccionados no son válidos');
        return;
      }

      // Verificar que el período existe en los catálogos cargados
      const periodoExiste = catalogos.periodos.some(p => p.id === periodoId);
      if (!periodoExiste) {
        alert(`Error: El período seleccionado no es válido. Por favor, seleccione un período de la lista.`);
        console.error('Período no encontrado en catálogos:', periodoId, 'Períodos disponibles:', catalogos.periodos);
        return;
      }

      const dataToSend = {
        docenteId: docenteId,
        periodoId: periodoId,
        mes: formData.mes,
        anio: anio,
      };
      
      console.log('Enviando datos para generar boleta:', dataToSend);
      
      await api.post('/pagos/generar-boleta', dataToSend);
      setShowModal(false);
      setFormData({
        docenteId: '',
        periodoId: '',
        mes: '',
        anio: new Date().getFullYear(),
      });
      cargarDatos();
      alert('✓ Boleta generada exitosamente');
    } catch (error: any) {
      console.error('Error al generar boleta:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Error al generar boleta';
      alert(`Error: ${errorMessage}`);
    }
  };

  const handleEditarBoleta = (boleta: Boleta) => {
    setBoletaEditar(boleta);
    setFormDataEditar({
      subtotal: boleta.subtotal || 0,
      descuentos: boleta.descuentos || 0,
      totalNeto: boleta.totalNeto || 0,
      observaciones: boleta.observaciones || '',
    });
    setShowModalEditar(true);
  };

  const handleGuardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!boletaEditar) return;
    try {
      await api.put(`/pagos/boletas/${boletaEditar.idBoleta}`, formDataEditar);
      setShowModalEditar(false);
      setBoletaEditar(null);
      cargarDatos();
      alert('✓ Boleta actualizada exitosamente');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al actualizar boleta');
    }
  };

  const handleEnviarARrhh = async (idBoleta: number) => {
    if (!confirm('¿Estás seguro de enviar esta boleta a RRHH?')) return;
    try {
      await api.post(`/pagos/boletas/${idBoleta}/enviar-rrhh`);
      cargarDatos();
      alert('✓ Boleta enviada a RRHH exitosamente');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al enviar boleta');
    }
  };

  const handleDescargarPdf = async (idBoleta: number) => {
    try {
      const response = await fetch(`http://localhost:8080/api/pagos/boletas/${idBoleta}/pdf`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        // Obtener el nombre del archivo del header Content-Disposition si está disponible
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `boleta_${idBoleta}.pdf`;
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
          if (filenameMatch) {
            filename = filenameMatch[1];
          }
        }
        
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Error al generar PDF' }));
        alert(errorData.message || 'Error al descargar el PDF');
      }
    } catch (error) {
      alert('Error al descargar PDF');
    }
  };

  const getEstadoBadge = (estado: string) => {
    const badges: { [key: string]: string } = {
      'Generada': 'bg-blue-100 text-blue-800',
      'EnviadaRRHH': 'bg-yellow-100 text-yellow-800',
      'EnviadaDocente': 'bg-purple-100 text-purple-800',
      'Firmada': 'bg-green-100 text-green-800',
      'Pagada': 'bg-gray-100 text-gray-800',
    };
    return badges[estado] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando boletas...</p>
        </div>
      </div>
    );
  }

  const totalPagar = boletas.reduce((sum, b) => sum + (b.totalNeto || 0), 0);
  const totalBoletas = boletas.length;
  const boletasFirmadas = boletas.filter(b => b.estado === 'Firmada').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">Gestión de Pagos</h1>
                <p className="text-gray-600">Administra y genera boletas de pago para docentes</p>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Generar Boleta
              </button>
            </div>

            {/* Estadísticas Rápidas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium mb-1">Total a Pagar</p>
                    <p className="text-3xl font-bold">S/ {totalPagar.toFixed(2)}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium mb-1">Total Boletas</p>
                    <p className="text-3xl font-bold">{totalBoletas}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm font-medium mb-1">Firmadas</p>
                    <p className="text-3xl font-bold">{boletasFirmadas}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Filtros y Búsqueda */}
            <div className="bg-white rounded-xl shadow-md p-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Buscar por docente o mes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Todos los estados</option>
                    <option value="Generada">Generada</option>
                    <option value="EnviadaRRHH">Enviada a RRHH</option>
                    <option value="EnviadaDocente">Enviada a Docente</option>
                    <option value="Firmada">Firmada</option>
                    <option value="Pagada">Pagada</option>
                    <option value="Observada">Observada</option>
                  </select>
                </div>
                <div>
                  <input
                    type="date"
                    placeholder="Fecha inicio"
                    value={filtroFechaInicio}
                    onChange={(e) => setFiltroFechaInicio(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <input
                    type="date"
                    placeholder="Fecha fin"
                    value={filtroFechaFin}
                    onChange={(e) => setFiltroFechaFin(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de Boletas */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {boletasFiltradas.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {boletas.length === 0 ? 'No hay boletas generadas' : 'No se encontraron resultados'}
                </h3>
                <p className="text-gray-500 mb-6">
                  {boletas.length === 0 
                    ? 'Comienza generando tu primera boleta de pago'
                    : 'Intenta ajustar los filtros de búsqueda'
                  }
                </p>
                {boletas.length === 0 && (
                  <button
                    onClick={() => setShowModal(true)}
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg"
                  >
                    Generar Primera Boleta
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Docente
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Período
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Mes
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Clases
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Asistencias
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Total Neto
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {boletasFiltradas.map((boleta, index) => (
                      <tr 
                        key={boleta.idBoleta}
                        className={`hover:bg-blue-50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{boleta.docenteNombre}</div>
                          <div className="text-sm text-gray-500">{boleta.codigoDocente}</div>
                          {boleta.observaciones && (
                            <div className="mt-1 text-xs text-yellow-600 flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                              Tiene observaciones
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {boleta.anio}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {boleta.mes}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {boleta.totalClases}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="font-medium">{boleta.totalAsistencias}</span>
                          <span className="text-gray-400"> / {boleta.totalClases}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                          S/ {boleta.totalNeto?.toFixed(2) || '0.00'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getEstadoBadge(boleta.estado)}`}>
                            {boleta.estado}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEditarBoleta(boleta)}
                              className="text-blue-600 hover:text-blue-900 transition-colors"
                              title="Editar boleta"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDescargarPdf(boleta.idBoleta)}
                              className="text-green-600 hover:text-green-900 transition-colors"
                              title="Descargar PDF"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </button>
                            {boleta.estado !== 'EnviadaRRHH' && boleta.estado !== 'EnviadaDocente' && (
                              <button
                                onClick={() => handleEnviarARrhh(boleta.idBoleta)}
                                className="text-purple-600 hover:text-purple-900 transition-colors"
                                title="Enviar a RRHH"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal Generar Boleta */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Generar Boleta de Pago
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleGenerarBoleta} className="p-6">
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Período Académico
                  </label>
                  <select
                    required
                    value={formData.periodoId}
                    onChange={(e) => setFormData({ ...formData, periodoId: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  >
                    <option value="">Seleccionar período...</option>
                    {catalogos.periodos.map((p) => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Docente
                  </label>
                  <select
                    required
                    value={formData.docenteId}
                    onChange={(e) => setFormData({ ...formData, docenteId: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  >
                    <option value="">Seleccionar docente...</option>
                    {catalogos.docentes.map((d) => (
                      <option key={d.idDocente} value={d.idDocente}>
                        {d.usuario?.nombres} {d.usuario?.apellidoPaterno} ({d.codigoDocente})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Mes
                    </label>
                    <select
                      required
                      value={formData.mes}
                      onChange={(e) => setFormData({ ...formData, mes: e.target.value })}
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                    >
                      <option value="">Seleccionar...</option>
                      {meses.map((mes) => (
                        <option key={mes} value={mes}>{mes}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Año
                    </label>
                    <input
                      type="number"
                      required
                      value={formData.anio}
                      onChange={(e) => setFormData({ ...formData, anio: parseInt(e.target.value) })}
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                      min="2020"
                      max="2030"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                >
                  Generar Boleta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Editar Boleta */}
      {showModalEditar && boletaEditar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Editar Boleta - {boletaEditar.docenteNombre}
                </h3>
                <button
                  onClick={() => {
                    setShowModalEditar(false);
                    setBoletaEditar(null);
                  }}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleGuardarEdicion} className="p-6">
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-4 rounded">
                <p className="text-sm text-yellow-700">
                  <strong>Nota:</strong> Puedes modificar los montos y agregar observaciones si hay reclamos o discrepancias.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subtotal</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formDataEditar.subtotal}
                    onChange={(e) => {
                      const subtotal = parseFloat(e.target.value) || 0;
                      const descuentos = formDataEditar.descuentos || 0;
                      setFormDataEditar({
                        ...formDataEditar,
                        subtotal,
                        totalNeto: subtotal - descuentos,
                      });
                    }}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Descuentos</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formDataEditar.descuentos}
                    onChange={(e) => {
                      const descuentos = parseFloat(e.target.value) || 0;
                      const subtotal = formDataEditar.subtotal || 0;
                      setFormDataEditar({
                        ...formDataEditar,
                        descuentos,
                        totalNeto: subtotal - descuentos,
                      });
                    }}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Total Neto</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formDataEditar.totalNeto}
                    onChange={(e) => {
                      const totalNeto = parseFloat(e.target.value) || 0;
                      const subtotal = formDataEditar.subtotal || 0;
                      setFormDataEditar({
                        ...formDataEditar,
                        totalNeto,
                        descuentos: subtotal - totalNeto,
                      });
                    }}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Observaciones (Opcional)
                </label>
                <textarea
                  rows={4}
                  value={formDataEditar.observaciones}
                  onChange={(e) => setFormDataEditar({ ...formDataEditar, observaciones: e.target.value })}
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe las observaciones o razones de la modificación..."
                />
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModalEditar(false);
                    setBoletaEditar(null);
                  }}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-all duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


