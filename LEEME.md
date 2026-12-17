# Coffee Cat ☕🐾

Sistema completo en **una sola carpeta y un solo proceso**: API (FastAPI), app del cliente y panel de administración. La web ya viene compilada, así que **solo necesitas Python 3.10 o superior** (recomendado 3.11–3.13).

## Cómo correrlo
1. Descomprime el zip **en una carpeta nueva** (no encima de proyectos anteriores).
2. **Windows:** doble clic en `INICIAR.bat`  ·  **Mac/Linux:** `./iniciar.sh`
3. Se abre el navegador en http://localhost:8000

| Qué | Dirección |
|---|---|
| App del cliente | http://localhost:8000 |
| Panel admin | http://localhost:8000/admin/ — `admin@coffeecat.com` / `Admin1234!` |
| Documentación de la API | http://localhost:8000/api/docs |

La primera vez tarda un minuto instalando dependencias. Los datos se guardan en `backend/coffee.db` (SQLite). Al primer arranque se crean el admin, los 8 productos y el cupón `MIAU20`.

> Para cambiar la clave del admin o la `SECRET_KEY`: copia `backend/.env.example` a `backend/.env`, edítalo y vuelve a iniciar.

## Prueba rápida del flujo
1. En la app: Onboarding → Registro → elige productos → Carrito → Checkout → **Pago móvil** → sube cualquier imagen y una referencia.
2. En el panel admin (`/admin/`) → **Pedidos** → abre el pedido, mira el comprobante → **Verificar pago**.
3. Cambia el estado a *En camino* y *Entregado*: la app del cliente lo refleja sola (cada 5 s) y suma miauditos.
4. En el panel, **Productos** y **Cupones** se editan en vivo.

## Problemas comunes
- **«No se encontró Python»**: instálalo desde python.org marcando *Add python.exe to PATH*, y vuelve a abrir `INICIAR.bat`.
- **Puerto 8000 ocupado**: cierra el otro programa (o una ventana anterior de Coffee Cat).
- **Quedó mal la instalación**: borra la carpeta `backend/venv` y ejecuta de nuevo.
- **Empezar con datos limpios**: detén el servidor y borra `backend/coffee.db` y `backend/uploads`.

## Si quieres modificar el diseño o el código
El código fuente de las dos webs está en `frontend/app` y `frontend/admin` (requiere Node 18+):
```
cd frontend/app    &  npm install  &  npm run dev        # http://localhost:5173 (con la API corriendo)
cd frontend/admin  &  npm install  &  npm run dev        # http://localhost:5174/admin/
```
Copia `.env.example` a `.env.local` en cada una para apuntar a la API. Para volver a compilar hacia `backend/web`: `npm run build:web` (en la app usa `VITE_API_URL=/api`; en PowerShell: `$env:VITE_API_URL="/api"; npm run build:web`).

## Estructura
```
coffee-cat/
├─ INICIAR.bat / iniciar.sh   arranque con un clic
├─ backend/                   FastAPI, modelos, pruebas (pytest) y web/ compilada
├─ frontend/app, frontend/admin   código fuente de las webs
└─ docker-compose.yml         opcional, para PostgreSQL
```

## Antes de publicarlo en internet
- El código de recuperación de contraseña **no se envía por correo/SMS**: con `DEBUG=true` la app lo muestra en un aviso. Conecta un proveedor en `backend/app/routers/auth.py` (hay un `TODO`) y pon `DEBUG=false`.
- Cambia `SECRET_KEY` y `ADMIN_PASSWORD`, usa HTTPS, y para más de un negocio pequeño pasa a PostgreSQL (`docker-compose.yml`).
- Falta límite de intentos de login y migraciones (Alembic).
