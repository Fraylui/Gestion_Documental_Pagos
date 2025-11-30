# 🚀 Cómo Iniciar el Backend

## Estado Actual
✅ Las tablas ya están creadas en PostgreSQL
✅ El backend está configurado para crear tablas automáticamente

## Pasos para Iniciar

### 1. Verificar que PostgreSQL esté ejecutándose
- Abre pgAdmin y verifica que el servidor esté conectado
- O verifica en los servicios de Windows que PostgreSQL esté activo

### 2. Verificar la base de datos existe
```sql
-- En pgAdmin, ejecuta:
SELECT datname FROM pg_database WHERE datname = 'escuela_pontificia';
```

### 3. Iniciar el Backend

**Opción A: Desde VS Code Terminal**
```bash
cd backend
mvn spring-boot:run
```

**Opción B: Desde PowerShell**
```powershell
cd "C:\Users\Fray Luis\Desktop\ELPProyecto\backend"
mvn spring-boot:run
```

### 4. Verificar que esté funcionando

Espera a que veas en la consola:
```
Started ElpApplication in X.XXX seconds
```

Luego verifica en el navegador o con curl:
```
http://localhost:8080/api/auth/verify
```

## ⚠️ Posibles Problemas

### Error: "Connection refused" o "Connection timed out"
- Verifica que PostgreSQL esté ejecutándose
- Verifica las credenciales en `application.properties`:
  ```properties
  spring.datasource.username=postgres
  spring.datasource.password=root  # Tu contraseña real
  ```

### Error: "Database does not exist"
- Crea la base de datos:
  ```sql
  CREATE DATABASE escuela_pontificia;
  ```

### Error: "Port 8080 already in use"
- Cierra otras aplicaciones que usen el puerto 8080
- O cambia el puerto en `application.properties`:
  ```properties
  server.port=8081
  ```

### El backend se detiene inmediatamente
- Revisa los logs en la consola para ver el error específico
- Verifica que todas las dependencias estén instaladas:
  ```bash
  mvn clean install
  ```

## 📋 Logs Esperados

Cuando el backend inicie correctamente, deberías ver:
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v3.2.0)

... (más logs) ...

Started ElpApplication in X.XXX seconds
```

## ✅ Verificación Final

Una vez iniciado, prueba:
1. Abre el navegador: `http://localhost:8080/api/auth/verify`
2. Deberías ver una respuesta JSON con `success: true`








