@echo off
echo ========================================
echo Configurando Base de Datos
echo Sistema de Gestion Documental y Pagos
echo ========================================
echo.

echo [1/3] Eliminando base de datos existente (si existe)...
psql -U postgres -c "DROP DATABASE IF EXISTS escuela_pontificia;" 2>nul

echo [2/3] Creando base de datos...
psql -U postgres -c "CREATE DATABASE escuela_pontificia;"
if %errorlevel% neq 0 (
    echo ERROR: No se pudo crear la base de datos
    echo Verifica que PostgreSQL este ejecutandose y que la contraseña sea correcta
    pause
    exit /b 1
)

echo [3/3] Ejecutando schema.sql...
psql -U postgres -d escuela_pontificia -f database\schema.sql
if %errorlevel% neq 0 (
    echo ERROR: No se pudo ejecutar schema.sql
    pause
    exit /b 1
)

echo [4/4] Ejecutando data.sql...
psql -U postgres -d escuela_pontificia -f database\data.sql
if %errorlevel% neq 0 (
    echo ERROR: No se pudo ejecutar data.sql
    pause
    exit /b 1
)

echo.
echo ========================================
echo Base de datos configurada correctamente!
echo ========================================
echo.
echo Puedes iniciar el backend ahora.
pause








