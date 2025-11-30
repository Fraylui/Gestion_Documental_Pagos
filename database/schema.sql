-- ============================================
-- SISTEMA DE GESTIÓN DOCUMENTAL Y PAGOS
-- Escuela Superior La Pontificia
-- Base de Datos: PostgreSQL 14
-- ============================================

-- Eliminar tablas si existen (en orden inverso de dependencias)
DROP TABLE IF EXISTS auditoria CASCADE;
DROP TABLE IF EXISTS notificaciones CASCADE;
DROP TABLE IF EXISTS tramites CASCADE;
DROP TABLE IF EXISTS documentos_destinatarios CASCADE;
DROP TABLE IF EXISTS documentos CASCADE;
DROP TABLE IF EXISTS boletas CASCADE;
DROP TABLE IF EXISTS asistencias CASCADE;
DROP TABLE IF EXISTS horarios CASCADE;
DROP TABLE IF EXISTS aulas CASCADE;
DROP TABLE IF EXISTS cursos CASCADE;
DROP TABLE IF EXISTS carreras CASCADE;
DROP TABLE IF EXISTS periodos CASCADE;
DROP TABLE IF EXISTS docentes CASCADE;
DROP TABLE IF EXISTS usuarios_roles CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- ============================================
-- TABLA: usuarios
-- ============================================
CREATE TABLE usuarios (
    id_usuario SERIAL PRIMARY KEY,
    dni VARCHAR(8) UNIQUE NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellido_paterno VARCHAR(100) NOT NULL,
    apellido_materno VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    direccion TEXT,
    password VARCHAR(255) NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Inactivo', 'Bloqueado')),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: roles
-- ============================================
CREATE TABLE roles (
    id_rol SERIAL PRIMARY KEY,
    nombre_rol VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: usuarios_roles
-- ============================================
CREATE TABLE usuarios_roles (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    rol_id INTEGER NOT NULL REFERENCES roles(id_rol) ON DELETE CASCADE,
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(usuario_id, rol_id)
);

-- ============================================
-- TABLA: docentes
-- ============================================
CREATE TABLE docentes (
    id_docente SERIAL PRIMARY KEY,
    usuario_id INTEGER UNIQUE NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    codigo_docente VARCHAR(20) UNIQUE NOT NULL,
    tipo_contrato VARCHAR(30) NOT NULL CHECK (tipo_contrato IN ('Tiempo Completo', 'Tiempo Parcial')),
    tarifa_hora DECIMAL(10, 2) NOT NULL,
    cuenta_bancaria VARCHAR(50),
    banco VARCHAR(100),
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Licencia', 'Cesado')),
    fecha_ingreso DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: periodos
-- ============================================
CREATE TABLE periodos (
    id_periodo SERIAL PRIMARY KEY,
    nombre VARCHAR(20) UNIQUE NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Finalizado')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: carreras
-- ============================================
CREATE TABLE carreras (
    id_carrera SERIAL PRIMARY KEY,
    nombre_carrera VARCHAR(200) NOT NULL,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: cursos
-- ============================================
CREATE TABLE cursos (
    id_curso SERIAL PRIMARY KEY,
    nombre_curso VARCHAR(200) NOT NULL,
    codigo_curso VARCHAR(20) UNIQUE NOT NULL,
    carrera_id INTEGER NOT NULL REFERENCES carreras(id_carrera) ON DELETE RESTRICT,
    creditos INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: aulas
-- ============================================
CREATE TABLE aulas (
    id_aula SERIAL PRIMARY KEY,
    nombre_aula VARCHAR(100) UNIQUE NOT NULL,
    capacidad INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: horarios
-- ============================================
CREATE TABLE horarios (
    id_horario SERIAL PRIMARY KEY,
    docente_id INTEGER NOT NULL REFERENCES docentes(id_docente) ON DELETE RESTRICT,
    curso_id INTEGER NOT NULL REFERENCES cursos(id_curso) ON DELETE RESTRICT,
    aula_id INTEGER NOT NULL REFERENCES aulas(id_aula) ON DELETE RESTRICT,
    periodo_id INTEGER NOT NULL REFERENCES periodos(id_periodo) ON DELETE RESTRICT,
    dia_semana VARCHAR(20) NOT NULL CHECK (dia_semana IN ('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado')),
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    estado VARCHAR(20) DEFAULT 'Activo' CHECK (estado IN ('Activo', 'Cancelado', 'Finalizado')),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_hora_fin_mayor CHECK (hora_fin > hora_inicio)
);

-- ============================================
-- TABLA: asistencias
-- ============================================
CREATE TABLE asistencias (
    id_asistencia SERIAL PRIMARY KEY,
    docente_id INTEGER NOT NULL REFERENCES docentes(id_docente) ON DELETE RESTRICT,
    horario_id INTEGER NOT NULL REFERENCES horarios(id_horario) ON DELETE RESTRICT,
    fecha DATE NOT NULL,
    hora_entrada TIME,
    hora_salida TIME,
    minutos_tardanza INTEGER DEFAULT 0,
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('Presente', 'Tardanza', 'Falta', 'Falta Justificada')),
    horas_trabajadas DECIMAL(4, 2),
    monto_pagar DECIMAL(10, 2) DEFAULT 0,
    descuento DECIMAL(10, 2) DEFAULT 0,
    observaciones TEXT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(docente_id, horario_id, fecha)
);

-- ============================================
-- TABLA: boletas
-- ============================================
CREATE TABLE boletas (
    id_boleta SERIAL PRIMARY KEY,
    docente_id INTEGER NOT NULL REFERENCES docentes(id_docente) ON DELETE RESTRICT,
    periodo_id INTEGER NOT NULL REFERENCES periodos(id_periodo) ON DELETE RESTRICT,
    mes VARCHAR(20) NOT NULL,
    anio INTEGER NOT NULL,
    total_horas DECIMAL(6, 2) DEFAULT 0,
    total_clases INTEGER DEFAULT 0,
    total_asistencias INTEGER DEFAULT 0,
    total_tardanzas INTEGER DEFAULT 0,
    total_faltas INTEGER DEFAULT 0,
    subtotal DECIMAL(10, 2) DEFAULT 0,
    descuentos DECIMAL(10, 2) DEFAULT 0,
    total_neto DECIMAL(10, 2) DEFAULT 0,
    archivo_pdf VARCHAR(500),
    archivo_excel VARCHAR(500),
    estado VARCHAR(30) DEFAULT 'Generada' CHECK (estado IN ('Generada', 'Enviada a RRHH', 'Enviada a Docente', 'Firmada', 'Pagada', 'Observada')),
    fecha_generacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_envio TIMESTAMP,
    fecha_firma TIMESTAMP,
    firma_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(docente_id, periodo_id, mes, anio)
);

-- ============================================
-- TABLA: documentos
-- ============================================
CREATE TABLE documentos (
    id_documento SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT,
    archivo VARCHAR(500) NOT NULL,
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('Contrato', 'Boleta', 'Comunicado', 'Resolución', 'Certificado', 'Otro')),
    remitente_id INTEGER NOT NULL REFERENCES usuarios(id_usuario) ON DELETE RESTRICT,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    requiere_firma BOOLEAN DEFAULT false,
    estado VARCHAR(20) DEFAULT 'Enviado' CHECK (estado IN ('Enviado', 'Firmado', 'Vencido')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: documentos_destinatarios
-- ============================================
CREATE TABLE documentos_destinatarios (
    id SERIAL PRIMARY KEY,
    documento_id INTEGER NOT NULL REFERENCES documentos(id_documento) ON DELETE CASCADE,
    docente_id INTEGER NOT NULL REFERENCES docentes(id_docente) ON DELETE CASCADE,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_visto TIMESTAMP,
    fecha_firma TIMESTAMP,
    estado VARCHAR(20) DEFAULT 'Enviado' CHECK (estado IN ('Enviado', 'Visto', 'Firmado', 'Rechazado')),
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(documento_id, docente_id)
);

-- ============================================
-- TABLA: tramites
-- ============================================
CREATE TABLE tramites (
    id_tramite SERIAL PRIMARY KEY,
    docente_id INTEGER NOT NULL REFERENCES docentes(id_docente) ON DELETE RESTRICT,
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('Permiso', 'Licencia', 'Certificado', 'Reclamo', 'Consulta', 'Otro')),
    titulo VARCHAR(255) NOT NULL,
    descripcion TEXT NOT NULL,
    archivo_adjunto VARCHAR(500),
    estado VARCHAR(30) DEFAULT 'Recibido' CHECK (estado IN ('Recibido', 'En Proceso', 'Aprobado', 'Rechazado')),
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_respuesta TIMESTAMP,
    respuesta TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: notificaciones
-- ============================================
CREATE TABLE notificaciones (
    id_notificacion SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    titulo VARCHAR(255) NOT NULL,
    mensaje TEXT NOT NULL,
    tipo VARCHAR(20) DEFAULT 'Info' CHECK (tipo IN ('Info', 'Alerta', 'Urgente')),
    leida BOOLEAN DEFAULT false,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_lectura TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: auditoria
-- ============================================
CREATE TABLE auditoria (
    id_auditoria SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    accion VARCHAR(50) NOT NULL,
    modulo VARCHAR(50) NOT NULL,
    descripcion TEXT,
    fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================

-- Índices en usuarios
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_dni ON usuarios(dni);
CREATE INDEX idx_usuarios_estado ON usuarios(estado);

-- Índices en usuarios_roles
CREATE INDEX idx_usuarios_roles_usuario ON usuarios_roles(usuario_id);
CREATE INDEX idx_usuarios_roles_rol ON usuarios_roles(rol_id);

-- Índices en docentes
CREATE INDEX idx_docentes_usuario ON docentes(usuario_id);
CREATE INDEX idx_docentes_codigo ON docentes(codigo_docente);
CREATE INDEX idx_docentes_estado ON docentes(estado);

-- Índices en horarios
CREATE INDEX idx_horarios_docente ON horarios(docente_id);
CREATE INDEX idx_horarios_curso ON horarios(curso_id);
CREATE INDEX idx_horarios_aula ON horarios(aula_id);
CREATE INDEX idx_horarios_periodo ON horarios(periodo_id);
CREATE INDEX idx_horarios_dia ON horarios(dia_semana);
CREATE INDEX idx_horarios_estado ON horarios(estado);

-- Índices en asistencias
CREATE INDEX idx_asistencias_docente ON asistencias(docente_id);
CREATE INDEX idx_asistencias_horario ON asistencias(horario_id);
CREATE INDEX idx_asistencias_fecha ON asistencias(fecha);
CREATE INDEX idx_asistencias_estado ON asistencias(estado);

-- Índices en boletas
CREATE INDEX idx_boletas_docente ON boletas(docente_id);
CREATE INDEX idx_boletas_periodo ON boletas(periodo_id);
CREATE INDEX idx_boletas_mes_anio ON boletas(mes, anio);
CREATE INDEX idx_boletas_estado ON boletas(estado);

-- Índices en documentos
CREATE INDEX idx_documentos_remitente ON documentos(remitente_id);
CREATE INDEX idx_documentos_tipo ON documentos(tipo);
CREATE INDEX idx_documentos_estado ON documentos(estado);

-- Índices en documentos_destinatarios
CREATE INDEX idx_doc_dest_documento ON documentos_destinatarios(documento_id);
CREATE INDEX idx_doc_dest_docente ON documentos_destinatarios(docente_id);
CREATE INDEX idx_doc_dest_estado ON documentos_destinatarios(estado);

-- Índices en tramites
CREATE INDEX idx_tramites_docente ON tramites(docente_id);
CREATE INDEX idx_tramites_tipo ON tramites(tipo);
CREATE INDEX idx_tramites_estado ON tramites(estado);

-- Índices en notificaciones
CREATE INDEX idx_notificaciones_usuario ON notificaciones(usuario_id);
CREATE INDEX idx_notificaciones_leida ON notificaciones(leida);
CREATE INDEX idx_notificaciones_fecha ON notificaciones(fecha_envio);

-- Índices en auditoria
CREATE INDEX idx_auditoria_usuario ON auditoria(usuario_id);
CREATE INDEX idx_auditoria_modulo ON auditoria(modulo);
CREATE INDEX idx_auditoria_fecha ON auditoria(fecha_hora);

-- ============================================
-- COMENTARIOS EN TABLAS
-- ============================================
COMMENT ON TABLE usuarios IS 'Usuarios del sistema (docentes y personal administrativo)';
COMMENT ON TABLE roles IS 'Roles del sistema (Docente, RRHH, Contabilidad, etc.)';
COMMENT ON TABLE docentes IS 'Información específica de los docentes';
COMMENT ON TABLE horarios IS 'Horarios de clases asignados a docentes';
COMMENT ON TABLE asistencias IS 'Registro de asistencias de docentes';
COMMENT ON TABLE boletas IS 'Boletas de pago mensuales';
COMMENT ON TABLE documentos IS 'Documentos enviados por RRHH';
COMMENT ON TABLE tramites IS 'Trámites y solicitudes de docentes';








