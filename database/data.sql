-- ============================================
-- DATOS INICIALES DEL SISTEMA
-- Escuela Superior La Pontificia
-- ============================================

-- Importante: Las contraseñas están encriptadas con BCrypt
-- Contraseña por defecto para todos: 123456
-- Hash BCrypt: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

-- ============================================
-- ROLES
-- ============================================
INSERT INTO roles (nombre_rol, descripcion) VALUES
('Docente', 'Personal docente que dicta clases'),
('Área Académica', 'Personal que gestiona horarios y cursos'),
('Recursos Humanos', 'Personal que gestiona documentos y trámites'),
('Contabilidad y Finanzas', 'Personal que gestiona pagos y boletas'),
('Administración General', 'Administrador del sistema con acceso completo');

-- ============================================
-- USUARIOS POR DEFECTO
-- ============================================
-- Contraseña: 123456 (hash BCrypt)
INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) VALUES
-- Docente
('12345678', 'Ana', 'Torres', 'García', 'ana.torres@pontificia.edu', '987654321', 'Av. Principal 123', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Activo'),

-- Área Académica
('23456789', 'Carlos', 'Vega', 'López', 'carlos.vega@pontificia.edu', '987654322', 'Av. Principal 124', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Activo'),

-- Recursos Humanos
('34567890', 'Luisa', 'Méndez', 'Ramírez', 'luisa.mendez@pontificia.edu', '987654323', 'Av. Principal 125', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Activo'),

-- Contabilidad y Finanzas
('45678901', 'Jorge', 'Luna', 'Sánchez', 'jorge.luna@pontificia.edu', '987654324', 'Av. Principal 126', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Activo'),

-- Administración General
('56789012', 'Sofía', 'Ramos', 'Díaz', 'sofia.ramos@pontificia.edu', '987654325', 'Av. Principal 127', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Activo');

-- ============================================
-- ASIGNACIÓN DE ROLES A USUARIOS
-- ============================================
INSERT INTO usuarios_roles (usuario_id, rol_id) VALUES
(1, 1), -- Ana Torres -> Docente
(2, 2), -- Carlos Vega -> Área Académica
(3, 3), -- Luisa Méndez -> RRHH
(4, 4), -- Jorge Luna -> Contabilidad
(5, 5); -- Sofía Ramos -> Administrador

-- ============================================
-- DOCENTES
-- ============================================
INSERT INTO docentes (usuario_id, codigo_docente, tipo_contrato, tarifa_hora, cuenta_bancaria, banco, estado, fecha_ingreso) VALUES
(1, 'DOC-001', 'Tiempo Completo', 50.00, '1234567890123456', 'BCP', 'Activo', '2024-01-15');

-- ============================================
-- PERÍODOS ACADÉMICOS
-- ============================================
INSERT INTO periodos (nombre, fecha_inicio, fecha_fin, estado) VALUES
('2024-I', '2024-01-01', '2024-06-30', 'Finalizado'),
('2024-II', '2024-07-01', '2024-12-31', 'Activo'),
('2025-I', '2025-01-01', '2025-06-30', 'Activo');

-- ============================================
-- CARRERAS
-- ============================================
INSERT INTO carreras (nombre_carrera, codigo) VALUES
('Administración de Empresas', 'ADM'),
('Contabilidad', 'CONT'),
('Marketing', 'MKT'),
('Computación e Informática', 'COMP'),
('Derecho', 'DER'),
('Psicología', 'PSI');

-- ============================================
-- CURSOS
-- ============================================
INSERT INTO cursos (nombre_curso, codigo_curso, carrera_id, creditos) VALUES
-- Administración
('Matemática Financiera', 'MAT101', 1, 4),
('Gestión Empresarial', 'GES201', 1, 3),
('Administración de Recursos Humanos', 'ARH301', 1, 3),

-- Contabilidad
('Contabilidad Básica', 'CONT101', 2, 4),
('Contabilidad Intermedia', 'CONT201', 2, 4),
('Auditoría', 'AUD301', 2, 3),

-- Marketing
('Marketing Digital', 'MKT101', 3, 3),
('Investigación de Mercados', 'MKT201', 3, 3),

-- Computación
('Programación I', 'PROG101', 4, 4),
('Base de Datos', 'BD201', 4, 4),
('Desarrollo Web', 'WEB301', 4, 3);

-- ============================================
-- AULAS
-- ============================================
INSERT INTO aulas (nombre_aula, capacidad) VALUES
('Aula 101', 30),
('Aula 102', 30),
('Aula 201', 40),
('Aula 202', 40),
('Aula 301', 50),
('Aula 302', 50),
('Laboratorio 101', 25),
('Laboratorio 102', 25),
('Auditorio Principal', 200),
('Sala de Conferencias', 50);

-- ============================================
-- HORARIOS DE EJEMPLO
-- ============================================
-- Horario para Ana Torres (Docente) - Matemática Financiera
INSERT INTO horarios (docente_id, curso_id, aula_id, periodo_id, dia_semana, hora_inicio, hora_fin, estado) VALUES
(1, 1, 5, 2, 'Lunes', '08:00', '10:00', 'Activo'),
(1, 1, 5, 2, 'Miércoles', '08:00', '10:00', 'Activo'),
(1, 1, 5, 2, 'Viernes', '08:00', '10:00', 'Activo');

-- ============================================
-- NOTIFICACIONES DE EJEMPLO
-- ============================================
INSERT INTO notificaciones (usuario_id, titulo, mensaje, tipo, leida) VALUES
(1, 'Bienvenido al Sistema', 'Bienvenido al Sistema de Gestión Documental y Pagos', 'Info', false),
(1, 'Nuevo Horario Asignado', 'Se te ha asignado un nuevo horario: Matemática Financiera - Lunes 08:00-10:00', 'Info', false);

-- ============================================
-- COMENTARIOS
-- ============================================
-- Nota: Para generar más usuarios de prueba, ejecutar scripts adicionales
-- Las contraseñas deben ser encriptadas con BCrypt antes de insertar








