# Plan de migración a Windows Server 2022 por Git

## Objetivo
Desplegar el proyecto en el servidor local `192.168.10.253` usando Git como mecanismo de distribución del código y Docker para la ejecución.

---

## 1. Qué preparar aquí antes de migrar

### 1.1. Ordenar y confirmar la configuración real del proyecto
Antes de subir al servidor, hay que corregir o validar estas diferencias detectadas en el repositorio:

- `docker-compose.yml` usa actualmente:
  - Frontend: `8081`
  - Backend: `3001`
  - PostgreSQL: `5433`
- La documentación antigua todavía menciona `5173`, `3000` y `5432`.
- El frontend se construye con `VITE_API_URL=http://localhost:3001/api`, lo cual **solo sirve en el navegador del mismo servidor** y **no funcionará desde otros equipos de la red**.
- El backend tiene CORS con una lista fija de orígenes y **no incluye** el servidor `192.168.10.253:8081`.
- El healthcheck de PostgreSQL en `docker-compose.yml` apunta a `farmacia_dinamica`, pero la base configurada es `farmacia_hospital`.

### 1.2. Dejar el repositorio listo para despliegue
Se recomienda preparar en Git:

- `main`: rama estable para producción
- `develop`: rama de trabajo
- despliegue al servidor siempre desde `main` o desde una `release/*`

### 1.3. No subir secretos al repositorio
Mantener fuera de Git:

- `.env`
- contraseñas reales
- secretos JWT reales
- backups del servidor

Sí conviene subir:

- `.env.example`
- `docker-compose.yml`
- Dockerfiles
- scripts de despliegue
- documentación técnica

### 1.4. Definir estos valores antes de instalar
Hay que decidir:

- URL final de acceso:
  - `http://192.168.10.253:8081`
- Puerto final del frontend
- Puerto final del backend
- Si PostgreSQL quedará expuesto o solo interno
- Contraseña real de base de datos
- `JWT_SECRET` de producción
- Carpeta del servidor donde vivirá el proyecto

---

## 2. Qué se necesita en el servidor

## 2.1. Software mínimo
En el servidor debe existir:

- Git
- Docker funcionando
- Docker Compose disponible (`docker compose` o `docker-compose`)
- Acceso administrativo al firewall de Windows
- Espacio suficiente para:
  - imágenes Docker
  - volumen PostgreSQL
  - logs
  - backups

## 2.2. Validaciones importantes por coexistencia con otro sistema Docker
Como el servidor ya tiene otro programa en Docker, hay que revisar:

- puertos ya ocupados
- nombres de contenedores
- nombres de volúmenes
- redes Docker existentes
- consumo de RAM/CPU/disco

Revisar especialmente si están libres:

- `8081` frontend
- `3001` backend
- `5433` postgres

Si alguno está ocupado, se deben cambiar en `docker-compose.yml` antes de migrar.

## 2.3. Firewall
Abrir solo los puertos necesarios:

- `8081/TCP` para frontend
- `3001/TCP` para backend solo si el frontend o terceros accederán directamente
- `5433/TCP` **solo si realmente se necesita acceso externo a PostgreSQL**

Recomendación:
- exponer frontend
- limitar backend a la red local
- no exponer PostgreSQL si no es necesario

## 2.4. Ubicación sugerida
Ejemplo recomendado:

- `C:\apps\farmacia_hospital`
- `C:\apps\farmacia_hospital\backups`

---

## 3. Flujo recomendado por Git

## 3.1. Modelo simple
1. Trabajar localmente en `develop`
2. Probar
3. Fusionar a `main`
4. En el servidor hacer `git pull`
5. Reconstruir contenedores

## 3.2. Modelo recomendado
- `develop`: desarrollo
- `release/x.y.z`: preproducción
- `main`: producción
- servidor siempre desplegado desde `main`

## 3.3. Recomendación práctica
Usar un repositorio remoto central y en el servidor:

- clonar una sola vez
- actualizar con `git pull`
- reiniciar con Docker

Esto evita copiar carpetas manualmente por USB o red.

---

## 4. Instalación inicial en el servidor

## 4.1. Preparación inicial
1. Instalar Git
2. Verificar Docker
3. Crear carpeta del proyecto
4. Clonar el repositorio
5. Crear `.env` local del servidor

## 4.2. Archivo `.env` del servidor
Debe contener al menos:

- credenciales reales de PostgreSQL
- `JWT_SECRET` seguro
- URL real del backend para el frontend
- configuración de entorno de producción

## 4.3. Primer despliegue
Secuencia esperada:

1. `git clone`
2. crear `.env`
3. `docker compose up -d --build`
4. validar contenedores
5. validar acceso web
6. validar login
7. validar persistencia en base de datos

---

## 5. Riesgos detectados antes de migrar

## Riesgo 1: frontend apuntando a localhost
Si se deja `VITE_API_URL=http://localhost:3001/api`, los clientes de otros equipos no podrán usar la aplicación correctamente.

## Riesgo 2: CORS fijo
El backend tiene orígenes quemados en código. Hay que volverlo configurable para aceptar `http://192.168.10.253:8081`.

## Riesgo 3: documentación desactualizada
Hay diferencias entre README, scripts y compose actual. Conviene unificar antes de instalar.

## Riesgo 4: healthcheck de PostgreSQL inconsistente
Hay que corregir el nombre de base en el healthcheck para evitar falsos errores.

## Riesgo 5: coexistencia con otro stack Docker
El otro sistema del servidor puede usar puertos o recursos ya ocupados.

---

## 6. Recomendación técnica antes de migrar

Antes de instalar en el servidor, conviene hacer estos ajustes en el repositorio:

1. parametrizar puertos con `.env`
2. parametrizar CORS con variable de entorno
3. corregir `VITE_API_URL`
4. corregir healthcheck de PostgreSQL
5. unificar documentación y scripts con los puertos reales
6. dejar un `.env.example` coherente con producción
7. agregar script de actualización por Git para servidor

---

## 7. Recomendación operativa

### Opción recomendada
- preparar una rama de despliegue estable
- corregir la configuración
- subir cambios a Git
- clonar en servidor
- desplegar desde Git

### No recomendado
- copiar carpeta manualmente
- usar `.env` local de desarrollo en producción
- dejar secretos versionados
- dejar frontend apuntando a `localhost`

---

## 8. Siguiente paso sugerido
Antes de instalar en `192.168.10.253`, conviene hacer una pequeña puesta a punto del repo para producción.

Checklist inmediato:

- [ ] corregir `docker-compose.yml`
- [ ] corregir CORS
- [ ] corregir URL del frontend
- [ ] revisar puertos libres en servidor
- [ ] crear `.env` de producción
- [ ] validar despliegue por Git
- [ ] probar desde otro equipo de la red
