import mimetypes
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.engine import make_url
from sqlalchemy.exc import OperationalError

from .config import settings
from .database import Base, SessionLocal, engine
from .routers import admin, auth, catalog, orders
from .seed import seed


@asynccontextmanager
async def lifespan(_: FastAPI):
    try:
        Base.metadata.create_all(engine)
    except OperationalError as exc:
        shown = make_url(settings.database_url).render_as_string(hide_password=True)
        raise RuntimeError(
            f"No se pudo conectar a la base de datos ({shown}).\n"
            "• Si no usas Docker/PostgreSQL: borra o comenta DATABASE_URL en backend/.env (se usará SQLite).\n"
            "• Si usas PostgreSQL: verifica que esté encendido y que usuario, clave y puerto sean correctos."
        ) from exc
    if settings.seed_on_startup:
        with SessionLocal() as db:
            seed(db)
    yield


app = FastAPI(
    title="Coffee Cat API", version="1.0.0", lifespan=lifespan,
    docs_url="/api/docs", openapi_url="/api/openapi.json", redoc_url=None,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
)
for r in (auth.router, catalog.router, orders.router, admin.router):
    app.include_router(r, prefix="/api")


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok"}


# En Windows el registro del sistema puede mapear .js a text/plain y el navegador lo rechaza
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("image/svg+xml", ".svg")

# Web ya compilada: el panel en /admin/ y la app del cliente en /
WEB = Path(__file__).resolve().parent.parent / "web"
if (WEB / "admin").is_dir():
    app.mount("/admin", StaticFiles(directory=WEB / "admin", html=True), name="admin-web")
if (WEB / "app").is_dir():
    app.mount("/", StaticFiles(directory=WEB / "app", html=True), name="app-web")
