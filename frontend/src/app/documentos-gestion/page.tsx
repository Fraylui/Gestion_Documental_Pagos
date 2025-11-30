'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import Navbar from '@/components/Navbar';

interface Documento {
  idDocumento: number;
  titulo: string;
  descripcion: string;
  archivo: string;
  tipo: string;
  remitenteNombre: string;
  fechaEnvio: string;
  requiereFirma: boolean;
  estado: string;
  destinatarios: Destinatario[];
}

interface Destinatario {
  docenteId: number;
  docenteNombre: string;
  estado: string;
  fechaVisto: string | null;
  fechaFirma: string | null;
  observaciones: string | null;
}

interface Docente {
  idDocente: number;
  codigoDocente: string;
  usuario: {
    nombres: string;
    apellidoPaterno: string;
    apellidoMaterno: string | null;
  };
}

export default function DocumentosGestionPage() {
  const router = useRouter();
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [docentes, setDocentes] = useState<Docente[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    archivo: '',
    tipo: '',
    requiereFirma: true,
    docenteIds: [] as number[],
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [busquedaDocente, setBusquedaDocente] = useState('');
  const [filtroVista, setFiltroVista] = useState<'todos' | 'enviados' | 'pendientes'>('todos');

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
      const [documentosRes, docentesRes] = await Promise.all([
        api.get('/documentos'),
        api.get('/catalogos/docentes'),
      ]);
      setDocumentos(documentosRes.data.data || []);
      setDocentes(docentesRes.data.data || []);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNew = () => {
    setFormData({
      titulo: '',
      descripcion: '',
      archivo: '',
      tipo: '',
      requiereFirma: true,
      docenteIds: [],
    });
    setSelectedFile(null);
    setBusquedaDocente('');
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar que sea PDF
      if (file.type !== 'application/pdf') {
        alert('Solo se permiten archivos PDF');
        e.target.value = '';
        return;
      }
      // Validar tamaño (10MB máximo)
      if (file.size > 10 * 1024 * 1024) {
        alert('El archivo no debe exceder 10MB');
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUploadFile = async (): Promise<string | null> => {
    if (!selectedFile) return null;

    try {
      setUploading(true);
      const formDataUpload = new FormData();
      formDataUpload.append('file', selectedFile);

      // Usar axios directamente para evitar que el interceptor sobrescriba Content-Type
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/documentos/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // No especificar Content-Type, el navegador lo hará automáticamente con el boundary
        },
        body: formDataUpload,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Error al subir el archivo');
      }

      return data.data;
    } catch (error: any) {
      console.error('Error al subir archivo:', error);
      alert(error.message || 'Error al subir el archivo');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.docenteIds.length === 0) {
      alert('Debes seleccionar al menos un docente');
      return;
    }
    
    let archivoPath = formData.archivo;
    
    // Si hay un archivo seleccionado, subirlo primero
    if (selectedFile) {
      const uploadedPath = await handleUploadFile();
      if (!uploadedPath) {
        return; // Error al subir, ya se mostró el mensaje
      }
      archivoPath = uploadedPath;
    } else if (!formData.archivo) {
      alert('Debes subir un archivo PDF o especificar la ruta del archivo');
      return;
    }

    try {
      await api.post('/documentos', {
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        archivo: archivoPath,
        tipo: formData.tipo,
        requiereFirma: formData.requiereFirma,
        docenteIds: formData.docenteIds,
      });
      alert('✓ Documento enviado exitosamente');
      setShowModal(false);
      setSelectedFile(null);
      setBusquedaDocente('');
      setFormData({
        titulo: '',
        descripcion: '',
        archivo: '',
        tipo: '',
        requiereFirma: true,
        docenteIds: [],
      });
      cargarDatos();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al enviar documento');
    }
  };

  const toggleDocente = (docenteId: number) => {
    setFormData(prev => ({
      ...prev,
      docenteIds: prev.docenteIds.includes(docenteId)
        ? prev.docenteIds.filter(id => id !== docenteId)
        : [...prev.docenteIds, docenteId],
    }));
  };

  const toggleSelectAll = () => {
    const docentesVisibles = docentesFiltrados.length > 0 ? docentesFiltrados : docentes;
    const todosSeleccionados = docentesVisibles.every(d => formData.docenteIds.includes(d.idDocente));
    
    if (todosSeleccionados) {
      // Deseleccionar solo los visibles
      setFormData(prev => ({
        ...prev,
        docenteIds: prev.docenteIds.filter(id => !docentesVisibles.some(d => d.idDocente === id))
      }));
    } else {
      // Seleccionar todos los visibles (sin duplicados)
      const nuevosIds = [...new Set([...formData.docenteIds, ...docentesVisibles.map(d => d.idDocente)])];
      setFormData(prev => ({ ...prev, docenteIds: nuevosIds }));
    }
  };

  // Filtrar docentes para el formulario
  const docentesFiltrados = docentes.filter(docente => {
    if (!busquedaDocente) return true;
    const nombreCompleto = `${docente.usuario.nombres} ${docente.usuario.apellidoPaterno} ${docente.usuario.apellidoMaterno || ''}`.trim().toLowerCase();
    const codigo = docente.codigoDocente.toLowerCase();
    const busqueda = busquedaDocente.toLowerCase();
    return nombreCompleto.includes(busqueda) || codigo.includes(busqueda);
  });

  const documentosFiltrados = documentos.filter(doc => {
    const matchSearch = !searchTerm || 
      doc.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.descripcion.toLowerCase().includes(searchTerm.toLowerCase());
    const matchEstado = !filtroEstado || doc.estado === filtroEstado;
    const matchTipo = !filtroTipo || doc.tipo === filtroTipo;
    
    // Filtro por vista (todos, enviados, pendientes)
    let matchVista = true;
    if (filtroVista === 'enviados') {
      // Documentos que tienen al menos un destinatario
      matchVista = doc.destinatarios.length > 0;
    } else if (filtroVista === 'pendientes') {
      // Documentos con destinatarios que no han firmado
      matchVista = doc.destinatarios.some(d => d.estado !== 'Firmado');
    }
    
    return matchSearch && matchEstado && matchTipo && matchVista;
  });

  // Estadísticas
  const totalDocumentos = documentos.length;
  const documentosEnviados = documentos.filter(d => d.estado === 'Enviado').length;
  const documentosFirmados = documentos.filter(d => d.estado === 'Firmado').length;
  const totalDestinatarios = documentos.reduce((sum, doc) => sum + doc.destinatarios.length, 0);
  const destinatariosFirmados = documentos.reduce((sum, doc) => 
    sum + doc.destinatarios.filter(d => d.estado === 'Firmado').length, 0
  , 0);

  if (loading && documentos.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Cargando documentos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <Navbar />
      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Header */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center">
                <svg className="w-10 h-10 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Gestión de Documentos
              </h1>
              <p className="text-gray-600">Envía y gestiona documentos para los docentes</p>
            </div>
            <button
              onClick={handleNew}
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nuevo Documento
            </button>
          </div>

          {/* Pestañas de Vista */}
          <div className="bg-white rounded-xl shadow-md p-1 mb-6 flex gap-2">
            <button
              onClick={() => setFiltroVista('todos')}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                filtroVista === 'todos'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Todos los Documentos ({documentos.length})
            </button>
            <button
              onClick={() => setFiltroVista('enviados')}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                filtroVista === 'enviados'
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Enviados ({documentos.filter(d => d.destinatarios.length > 0).length})
            </button>
            <button
              onClick={() => setFiltroVista('pendientes')}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                filtroVista === 'pendientes'
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Pendientes de Firma ({documentos.filter(d => d.destinatarios.some(dest => dest.estado !== 'Firmado')).length})
            </button>
          </div>

          {/* Estadísticas Rápidas */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium mb-1">Total Documentos</p>
                  <p className="text-3xl font-bold">{totalDocumentos}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm font-medium mb-1">Enviados</p>
                  <p className="text-3xl font-bold">{documentosEnviados}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium mb-1">Firmados</p>
                  <p className="text-3xl font-bold">{documentosFirmados}</p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium mb-1">Tasa de Firma</p>
                  <p className="text-3xl font-bold">
                    {totalDestinatarios > 0 
                      ? Math.round((destinatariosFirmados / totalDestinatarios) * 100) 
                      : 0}%
                  </p>
                </div>
                <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filtros de Búsqueda
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Buscar</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Buscar por título, descripción..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Filtrar por Estado</label>
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los estados</option>
                  <option value="Enviado">Enviado</option>
                  <option value="Firmado">Firmado</option>
                  <option value="Vencido">Vencido</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Filtrar por Tipo</label>
                <select
                  value={filtroTipo}
                  onChange={(e) => setFiltroTipo(e.target.value)}
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos los tipos</option>
                  <option value="Contrato">Contrato</option>
                  <option value="Boleta">Boleta</option>
                  <option value="Comunicado">Comunicado</option>
                  <option value="Resolución">Resolución</option>
                  <option value="Certificado">Certificado</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
            </div>
          </div>

          {/* Lista de Documentos */}
          {documentosFiltrados.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-16 text-center">
              <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No hay documentos</h3>
              <p className="text-gray-500 mb-4">Comienza enviando un documento a los docentes</p>
              <button
                onClick={handleNew}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
              >
                Crear Primer Documento
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {documentosFiltrados.map((documento) => {
                const totalDest = documento.destinatarios.length;
                const vistos = documento.destinatarios.filter(d => d.estado === 'Visto' || d.estado === 'Firmado').length;
                const firmados = documento.destinatarios.filter(d => d.estado === 'Firmado').length;
                
                return (
                  <div key={documento.idDocumento} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-200">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{documento.titulo}</h3>
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                              documento.tipo === 'Contrato' ? 'bg-purple-100 text-purple-800' :
                              documento.tipo === 'Boleta' ? 'bg-blue-100 text-blue-800' :
                              documento.tipo === 'Comunicado' ? 'bg-green-100 text-green-800' :
                              documento.tipo === 'Resolución' ? 'bg-orange-100 text-orange-800' :
                              documento.tipo === 'Certificado' ? 'bg-pink-100 text-pink-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {documento.tipo}
                            </span>
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                              documento.estado === 'Firmado' ? 'bg-green-100 text-green-800' :
                              documento.estado === 'Enviado' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {documento.estado}
                            </span>
                            {documento.requiereFirma && (
                              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                Requiere Firma
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 mb-4">{documento.descripcion}</p>
                        </div>
                      </div>

                      {/* Estadísticas del Documento */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-600">{totalDest}</p>
                          <p className="text-xs text-gray-600">Destinatarios</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-yellow-600">{vistos}</p>
                          <p className="text-xs text-gray-600">Vistos</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-600">{firmados}</p>
                          <p className="text-xs text-gray-600">Firmados</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-purple-600">
                            {totalDest > 0 ? Math.round((firmados / totalDest) * 100) : 0}%
                          </p>
                          <p className="text-xs text-gray-600">Tasa de Firma</p>
                        </div>
                      </div>

                      {/* Lista de Destinatarios */}
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Destinatarios ({documento.destinatarios.length}):</h4>
                        <div className="space-y-3">
                          {documento.destinatarios.map((dest) => (
                            <div key={dest.docenteId} className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-gray-900">{dest.docenteNombre}</span>
                                <span className={`px-3 py-1 text-xs rounded-full font-semibold border ${
                                  dest.estado === 'Firmado' ? 'bg-green-100 text-green-800 border-green-200' :
                                  dest.estado === 'Visto' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                  'bg-blue-100 text-blue-800 border-blue-200'
                                }`}>
                                  {dest.estado}
                                </span>
                              </div>
                              
                              {/* Fechas de seguimiento */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-600 mb-2">
                                {dest.fechaVisto && (
                                  <div className="flex items-center">
                                    <svg className="w-3 h-3 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                    <span>Visto: {new Date(dest.fechaVisto).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                )}
                                {dest.fechaFirma && (
                                  <div className="flex items-center">
                                    <svg className="w-3 h-3 mr-1 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-green-700 font-medium">Firmado: {new Date(dest.fechaFirma).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                )}
                                {!dest.fechaVisto && !dest.fechaFirma && (
                                  <div className="flex items-center text-orange-600">
                                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>Pendiente de revisión</span>
                                  </div>
                                )}
                              </div>

                              {dest.observaciones && (
                                <div className="mt-2 p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded">
                                  <div className="flex items-start">
                                    <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                    <div className="flex-1">
                                      <p className="text-xs font-semibold text-yellow-800 mb-1">Observaciones del docente:</p>
                                      <p className="text-sm text-yellow-900">{dest.observaciones}</p>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center text-sm text-gray-600">
                        <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <strong className="mr-2">Fecha de envío:</strong>
                        {new Date(documento.fechaEnvio).toLocaleDateString('es-ES', { 
                          day: '2-digit', 
                          month: 'long', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Modal Crear Documento */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 rounded-t-xl sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Nuevo Documento
                </h3>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setBusquedaDocente('');
                    setFormData({
                      titulo: '',
                      descripcion: '',
                      archivo: '',
                      tipo: '',
                      requiereFirma: true,
                      docenteIds: [],
                    });
                    setSelectedFile(null);
                  }}
                  className="text-white hover:text-gray-200 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Título *</label>
                  <input
                    type="text"
                    required
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Contrato de trabajo 2025"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
                  <textarea
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    rows={3}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Descripción del documento..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Documento *</label>
                  <select
                    required
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Seleccionar tipo...</option>
                    <option value="Contrato">Contrato</option>
                    <option value="Boleta">Boleta</option>
                    <option value="Comunicado">Comunicado</option>
                    <option value="Resolución">Resolución</option>
                    <option value="Certificado">Certificado</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subir Archivo PDF *</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors">
                    <div className="space-y-1 text-center">
                      {selectedFile ? (
                        <div className="flex items-center justify-center space-x-2">
                          <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <div className="text-left">
                            <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                            <p className="text-xs text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFile(null);
                              setFormData({ ...formData, archivo: '' });
                            }}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <>
                          <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <div className="flex text-sm text-gray-600">
                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                              <span>Selecciona un archivo</span>
                              <input
                                id="file-upload"
                                name="file-upload"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={handleFileChange}
                                className="sr-only"
                                required={!formData.archivo}
                              />
                            </label>
                            <p className="pl-1">o arrastra y suelta</p>
                          </div>
                          <p className="text-xs text-gray-500">PDF hasta 10MB</p>
                        </>
                      )}
                    </div>
                  </div>
                  {!selectedFile && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500 mb-2">O especifica una ruta manual:</p>
                      <input
                        type="text"
                        value={formData.archivo}
                        onChange={(e) => setFormData({ ...formData, archivo: e.target.value })}
                        className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                        placeholder="/uploads/documento.pdf (opcional si subes archivo)"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    ¿Requiere Firma Digital? *
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, requiereFirma: true })}
                      className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                        formData.requiereFirma
                          ? 'border-green-500 bg-green-50 shadow-md'
                          : 'border-gray-300 bg-white hover:border-green-300 hover:bg-green-50'
                      }`}
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                          formData.requiereFirma ? 'bg-green-500' : 'bg-gray-200'
                        }`}>
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        </div>
                        <p className={`font-semibold text-sm ${formData.requiereFirma ? 'text-green-700' : 'text-gray-700'}`}>
                          Sí, requiere firma
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          El docente debe firmar digitalmente
                        </p>
                      </div>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, requiereFirma: false })}
                      className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                        !formData.requiereFirma
                          ? 'border-blue-500 bg-blue-50 shadow-md'
                          : 'border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                          !formData.requiereFirma ? 'bg-blue-500' : 'bg-gray-200'
                        }`}>
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </div>
                        <p className={`font-semibold text-sm ${!formData.requiereFirma ? 'text-blue-700' : 'text-gray-700'}`}>
                          No, no requiere firma
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Solo para información o lectura
                        </p>
                      </div>
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 flex items-center">
                    <svg className="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Según base legal, se autoriza el uso de firmas digitales/electrónicas para documentos que lo requieran
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-semibold text-gray-700">
                      Seleccionar Docentes Destinatarios * ({formData.docenteIds.length} seleccionados)
                    </label>
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      {formData.docenteIds.length === docentesFiltrados.length && docentesFiltrados.length > 0
                        ? 'Deseleccionar Todos' 
                        : 'Seleccionar Todos'}
                    </button>
                  </div>
                  
                  {/* Buscador de Docentes */}
                  <div className="mb-3">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        value={busquedaDocente}
                        onChange={(e) => setBusquedaDocente(e.target.value)}
                        placeholder="Buscar docente por nombre o código..."
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                      />
                      {busquedaDocente && (
                        <button
                          type="button"
                          onClick={() => setBusquedaDocente('')}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        >
                          <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                    {busquedaDocente && (
                      <p className="text-xs text-gray-500 mt-1">
                        {docentesFiltrados.length} docente(s) encontrado(s)
                      </p>
                    )}
                  </div>

                  <div className="border border-gray-300 rounded-lg p-4 max-h-64 overflow-y-auto bg-gray-50">
                    {docentes.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No hay docentes disponibles</p>
                    ) : docentesFiltrados.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">
                        No se encontraron docentes con "{busquedaDocente}"
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {docentesFiltrados.map((docente) => {
                          const nombreCompleto = `${docente.usuario.nombres} ${docente.usuario.apellidoPaterno} ${docente.usuario.apellidoMaterno || ''}`.trim();
                          const isSelected = formData.docenteIds.includes(docente.idDocente);
                          return (
                            <label
                              key={docente.idDocente}
                              className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                                isSelected ? 'bg-blue-100 border-2 border-blue-500' : 'bg-white border-2 border-gray-200 hover:border-blue-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleDocente(docente.idDocente)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <div className="ml-3 flex-1">
                                <p className="text-sm font-medium text-gray-900">{nombreCompleto}</p>
                                <p className="text-xs text-gray-500">Código: {docente.codigoDocente}</p>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setSelectedFile(null);
                    setBusquedaDocente('');
                    setFormData({
                      titulo: '',
                      descripcion: '',
                      archivo: '',
                      tipo: '',
                      requiereFirma: true,
                      docenteIds: [],
                    });
                  }}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-all duration-200"
                  disabled={uploading}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {uploading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Subiendo...
                    </>
                  ) : (
                    'Enviar Documento'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

