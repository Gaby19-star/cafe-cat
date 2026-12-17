# Coffee Cat — sistema completo ☕🐾

| Carpeta | Qué es | Puerto |
|---|---|---|
| `backend/` | API FastAPI + PostgreSQL (SQLAlchemy 2) | 8000 (docs en `/docs`) |
| `admin/` | Panel de administración (React + Vite) | 5174 |
| `app/` | App del cliente (React + Vite), conectada a la API | 5173 |

## Requisitos
Python 3.10+ y Node.js 18+. Docker solo si quieres PostgreSQL.

## Arranque rápido (sin Docker, usa SQLite)
- **Windows:** doble clic en `iniciar-windows.bat`.
- **Mac / Linux:** `./iniciar.sh`

Instala todo, abre 3 procesos y te lleva a **App** http://localhost:5173 · **Admin** http://localhost:5174 · **API** http://localhost:8000/docs
Admin por defecto: `admin@coffeecat.com` / `Admin1234!` (cámbialo en `backend/.env`).

## Arranque manual
```bash
# API
cd backend
python -m venv venv
venv\Scripts\activate            # Windows  (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
uvicorn app.main:app --reload     # sin .env usa SQLite

# Panel admin (otra terminal)
cd admin && copy .env.example .env && npm install && npm run dev     # Mac/Linux: cp
# App cliente (otra terminal)
cd app && copy .env.example .env && npm install && npm run dev
```
> Si copias `backend/.env.example` a `.env`, también usa SQLite. Solo usa PostgreSQL si descomentas `DATABASE_URL`.

## Con Docker (PostgreSQL)
```bash
docker compose up --build        # Postgres + API en http://localhost:8000
```
Luego arranca `admin/` y `app/` como arriba.

## Problemas comunes
- **«No se pudo conectar a la base de datos»**: tienes `DATABASE_URL` de PostgreSQL pero no está encendido. Bórrala o comenta la línea para usar SQLite.
- **La app muestra «No hay conexión con el servidor»**: la API no está corriendo en el puerto 8000, o falta `app/.env` con `VITE_API_URL=http://localhost:8000` (reinicia `npm run dev` tras crearlo).
- **El panel dice «Failed to fetch»**: igual, revisa que la API esté arriba y que `CORS_ORIGINS` incluya el puerto del panel.
- **`pip`/`npm` no se reconocen**: instala Python/Node y reabre la terminal.

Al primer arranque se crean: el usuario admin (`ADMIN_EMAIL` / `ADMIN_PASSWORD` del `.env`), los 8 productos del menú y el cupón `MIAU20`.

## Flujo de un pedido
1. El cliente arma el carrito y confirma → `POST /orders`. **El servidor recalcula precios, envío y descuento**; nunca confía en los totales del cliente.
2. Pago móvil / Transferencia / Zelle: el cliente sube el comprobante (`POST /orders/{id}/proof`, JPG/PNG/WEBP/PDF, máx. 5 MB) → pago «En revisión».
3. En el panel admin se ve el comprobante y se **verifica** (pedido pasa a «Preparando») o se **rechaza** (pedido cancelado).
4. El admin avanza el estado: Preparando → En camino → Entregado. La app del cliente lo consulta cada 5 s.
5. Al marcar «Entregado» el cliente recibe miauditos (1 por cada $ del total), una sola vez.
Tarjeta queda «Verificado» y Efectivo «Contra entrega», ambos directo a «Preparando».

## Seguridad y pendientes antes de producción
- Contraseñas con bcrypt; JWT de 7 días; recuperación con código de 4 dígitos (10 min, máx. 5 intentos, hash en BD).
- **El código OTP aún no se envía por correo/SMS**: con `DEBUG=true` la API lo devuelve (la app lo muestra en un aviso). En producción pon `DEBUG=false` y conecta un proveedor en `routers/auth.py` (hay un `TODO`).
- Los comprobantes solo los ve el admin (`/admin/orders/{id}/proof`), no están en una ruta pública.
- Falta: límite de intentos de login (rate limit), migraciones con Alembic (ahora `create_all`), HTTPS y `CORS_ORIGINS` con tu dominio real.
- Inicio de sesión con Google/Apple: los botones existen pero muestran «próximamente».

## Pruebas
`cd backend && pytest` (6 pruebas: auth, recuperación, precios, comprobante, permisos, verificación, puntos, CRUD de productos).
