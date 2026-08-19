from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings
from app.core.database import init_db

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="Your Farm. Your Language. Your Region. Your Intelligence.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.api.auth import router as auth_router
from app.api.fields import router as fields_router
from app.api.soil import router as soil_router
from app.api.crops import router as crops_router
from app.api.recommendations import router as recommendations_router
from app.api.farm import router as farm_router
from app.api.weather import router as weather_router
from app.api.assistant import router as assistant_router
from app.api.misc import router as misc_router
from app.api.admin import router as admin_router

app.include_router(auth_router, prefix="/api")
app.include_router(fields_router, prefix="/api")
app.include_router(soil_router, prefix="/api")
app.include_router(crops_router, prefix="/api")
app.include_router(recommendations_router, prefix="/api")
app.include_router(farm_router, prefix="/api")
app.include_router(weather_router, prefix="/api")
app.include_router(assistant_router, prefix="/api")
app.include_router(misc_router, prefix="/api")
app.include_router(admin_router, prefix="/api")


@app.get("/api/health")
async def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "version": "1.0.0"}
