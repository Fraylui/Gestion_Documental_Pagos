-- ============================================
-- DATOS INICIALES DEL SISTEMA
-- Escuela Superior La Pontificia
-- ============================================

-- Importante: Las contraseñas están encriptadas con BCrypt
-- Contraseña por defecto para todos: 123456
-- Hash BCrypt válido para "123456": $2a$10$rKqJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJq
-- Hash BCrypt actualizado: $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi

-- ============================================
-- ROLES (solo si no existen)
-- ============================================
INSERT INTO roles (nombre_rol, descripcion) 
SELECT 'Docente', 'Personal docente que dicta clases'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE nombre_rol = 'Docente');

INSERT INTO roles (nombre_rol, descripcion) 
SELECT 'Área Académica', 'Personal que gestiona horarios y cursos'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE nombre_rol = 'Área Académica');

INSERT INTO roles (nombre_rol, descripcion) 
SELECT 'Recursos Humanos', 'Personal que gestiona documentos y trámites'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE nombre_rol = 'Recursos Humanos');

INSERT INTO roles (nombre_rol, descripcion) 
SELECT 'Contabilidad y Finanzas', 'Personal que gestiona pagos y boletas'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE nombre_rol = 'Contabilidad y Finanzas');

INSERT INTO roles (nombre_rol, descripcion) 
SELECT 'Administración General', 'Administrador del sistema con acceso completo'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE nombre_rol = 'Administración General');

-- ============================================
-- USUARIOS POR DEFECTO (solo si no existen)
-- ============================================
-- Contraseña: 123456 (hash BCrypt)
INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '12345678', 'Ana', 'Torres', 'García', 'ana.torres@pontificia.edu', '987654321', 'Av. Principal 123', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'ana.torres@pontificia.edu');

INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '23456789', 'Carlos', 'Vega', 'López', 'carlos.vega@pontificia.edu', '987654322', 'Av. Principal 124', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'carlos.vega@pontificia.edu');

INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '34567890', 'María', 'González', 'Sánchez', 'maria.gonzalez@pontificia.edu', '987654323', 'Av. Principal 125', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'maria.gonzalez@pontificia.edu');

INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '45678901', 'Luis', 'Ramírez', 'Martínez', 'luis.ramirez@pontificia.edu', '987654324', 'Av. Principal 126', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'luis.ramirez@pontificia.edu');

INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '56789012', 'Admin', 'Sistema', 'Principal', 'admin@pontificia.edu', '987654325', 'Av. Principal 127', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'admin@pontificia.edu');

-- ============================================
-- ASIGNAR ROLES A USUARIOS
-- ============================================
INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'ana.torres@pontificia.edu' AND r.nombre_rol = 'Docente'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'carlos.vega@pontificia.edu' AND r.nombre_rol = 'Área Académica'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'maria.gonzalez@pontificia.edu' AND r.nombre_rol = 'Recursos Humanos'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'luis.ramirez@pontificia.edu' AND r.nombre_rol = 'Contabilidad y Finanzas'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'admin@pontificia.edu' AND r.nombre_rol = 'Administración General'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

-- ============================================
-- CREAR DOCENTES
-- ============================================
-- Docente 1: Ana Torres
INSERT INTO docentes (usuario_id, codigo_docente, tarifa_hora, banco, cuenta_bancaria, tipo_contrato, estado, fecha_ingreso)
SELECT u.id_usuario, 'DOC001', 50.00, 'Banco de la Nación', '1234567890', 'TiempoCompleto', 'Activo', '2024-01-15'
FROM usuarios u
WHERE u.email = 'ana.torres@pontificia.edu'
AND NOT EXISTS (SELECT 1 FROM docentes d WHERE d.usuario_id = u.id_usuario);

-- Crear usuarios adicionales para más docentes
INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '87654321', 'Roberto', 'Mendoza', 'Vargas', 'roberto.mendoza@pontificia.edu', '987654326', 'Av. Principal 128', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'roberto.mendoza@pontificia.edu');

INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '76543210', 'Carmen', 'Silva', 'Rojas', 'carmen.silva@pontificia.edu', '987654327', 'Av. Principal 129', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'carmen.silva@pontificia.edu');

INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '65432109', 'Pedro', 'Castro', 'Morales', 'pedro.castro@pontificia.edu', '987654328', 'Av. Principal 130', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'pedro.castro@pontificia.edu');

INSERT INTO usuarios (dni, nombres, apellido_paterno, apellido_materno, email, telefono, direccion, password, estado) 
SELECT '54321098', 'Laura', 'Jiménez', 'Flores', 'laura.jimenez@pontificia.edu', '987654329', 'Av. Principal 131', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'laura.jimenez@pontificia.edu');

-- Asignar rol de Docente a los nuevos usuarios
INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'roberto.mendoza@pontificia.edu' AND r.nombre_rol = 'Docente'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'carmen.silva@pontificia.edu' AND r.nombre_rol = 'Docente'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'pedro.castro@pontificia.edu' AND r.nombre_rol = 'Docente'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

INSERT INTO usuarios_roles (usuario_id, rol_id)
SELECT u.id_usuario, r.id_rol
FROM usuarios u, roles r
WHERE u.email = 'laura.jimenez@pontificia.edu' AND r.nombre_rol = 'Docente'
AND NOT EXISTS (SELECT 1 FROM usuarios_roles ur WHERE ur.usuario_id = u.id_usuario AND ur.rol_id = r.id_rol);

-- Crear docentes para los nuevos usuarios
INSERT INTO docentes (usuario_id, codigo_docente, tarifa_hora, banco, cuenta_bancaria, tipo_contrato, estado, fecha_ingreso)
SELECT u.id_usuario, 'DOC002', 45.00, 'BCP', '2345678901', 'TiempoCompleto', 'Activo', '2024-02-01'
FROM usuarios u
WHERE u.email = 'roberto.mendoza@pontificia.edu'
AND NOT EXISTS (SELECT 1 FROM docentes d WHERE d.usuario_id = u.id_usuario);

INSERT INTO docentes (usuario_id, codigo_docente, tarifa_hora, banco, cuenta_bancaria, tipo_contrato, estado, fecha_ingreso)
SELECT u.id_usuario, 'DOC003', 40.00, 'Interbank', '3456789012', 'TiempoParcial', 'Activo', '2024-02-15'
FROM usuarios u
WHERE u.email = 'carmen.silva@pontificia.edu'
AND NOT EXISTS (SELECT 1 FROM docentes d WHERE d.usuario_id = u.id_usuario);

INSERT INTO docentes (usuario_id, codigo_docente, tarifa_hora, banco, cuenta_bancaria, tipo_contrato, estado, fecha_ingreso)
SELECT u.id_usuario, 'DOC004', 55.00, 'Scotiabank', '4567890123', 'TiempoCompleto', 'Activo', '2024-03-01'
FROM usuarios u
WHERE u.email = 'pedro.castro@pontificia.edu'
AND NOT EXISTS (SELECT 1 FROM docentes d WHERE d.usuario_id = u.id_usuario);

INSERT INTO docentes (usuario_id, codigo_docente, tarifa_hora, banco, cuenta_bancaria, tipo_contrato, estado, fecha_ingreso)
SELECT u.id_usuario, 'DOC005', 42.00, 'BBVA', '5678901234', 'TiempoParcial', 'Licencia', '2023-12-01'
FROM usuarios u
WHERE u.email = 'laura.jimenez@pontificia.edu'
AND NOT EXISTS (SELECT 1 FROM docentes d WHERE d.usuario_id = u.id_usuario);

-- ============================================
-- PERÍODOS ACADÉMICOS
-- ============================================
INSERT INTO periodos (nombre, fecha_inicio, fecha_fin, estado)
SELECT '2024-I', '2024-03-01', '2024-07-31', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM periodos WHERE nombre = '2024-I');

INSERT INTO periodos (nombre, fecha_inicio, fecha_fin, estado)
SELECT '2024-II', '2024-08-01', '2024-12-31', 'Activo'
WHERE NOT EXISTS (SELECT 1 FROM periodos WHERE nombre = '2024-II');

-- ============================================
-- CARRERAS
-- ============================================
INSERT INTO carreras (codigo, nombre_carrera)
SELECT 'ING001', 'Ingeniería de Sistemas'
WHERE NOT EXISTS (SELECT 1 FROM carreras WHERE codigo = 'ING001');

INSERT INTO carreras (codigo, nombre_carrera)
SELECT 'ADM001', 'Administración'
WHERE NOT EXISTS (SELECT 1 FROM carreras WHERE codigo = 'ADM001');

-- ============================================
-- CICLOS ACADÉMICOS (10 ciclos por carrera)
-- ============================================
-- Ciclos para Ingeniería de Sistemas (ING001)
INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo I', 'Primer ciclo académico', 1, 1, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo I' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo II', 'Segundo ciclo académico', 1, 2, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo II' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo III', 'Tercer ciclo académico', 1, 3, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo III' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo IV', 'Cuarto ciclo académico', 1, 4, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo IV' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo V', 'Quinto ciclo académico', 1, 5, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo V' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo VI', 'Sexto ciclo académico', 1, 6, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo VI' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo VII', 'Séptimo ciclo académico', 1, 7, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo VII' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo VIII', 'Octavo ciclo académico', 1, 8, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo VIII' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo IX', 'Noveno ciclo académico', 1, 9, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo IX' AND carrera_id = c.id_carrera);

INSERT INTO ciclos (nombre, descripcion, duracion_anios, orden, carrera_id, estado)
SELECT 'Ciclo X', 'Décimo ciclo académico', 1, 10, c.id_carrera, 'Activo'
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM ciclos WHERE nombre = 'Ciclo X' AND carrera_id = c.id_carrera);

-- ============================================
-- CURSOS
-- ============================================
INSERT INTO cursos (codigo_curso, nombre_curso, creditos, carrera_id)
SELECT 'SIS101', 'Programación I', 4, c.id_carrera
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM cursos WHERE codigo_curso = 'SIS101');

INSERT INTO cursos (codigo_curso, nombre_curso, creditos, carrera_id)
SELECT 'SIS102', 'Base de Datos', 4, c.id_carrera
FROM carreras c
WHERE c.codigo = 'ING001'
AND NOT EXISTS (SELECT 1 FROM cursos WHERE codigo_curso = 'SIS102');

-- ============================================
-- AULAS
-- ============================================
INSERT INTO aulas (nombre_aula, capacidad)
SELECT 'Aula 101', 40
WHERE NOT EXISTS (SELECT 1 FROM aulas WHERE nombre_aula = 'Aula 101');

INSERT INTO aulas (nombre_aula, capacidad)
SELECT 'Aula 102', 35
WHERE NOT EXISTS (SELECT 1 FROM aulas WHERE nombre_aula = 'Aula 102');

INSERT INTO aulas (nombre_aula, capacidad)
SELECT 'Laboratorio de Computación', 30
WHERE NOT EXISTS (SELECT 1 FROM aulas WHERE nombre_aula = 'Laboratorio de Computación');
