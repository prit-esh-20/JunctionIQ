from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.routers.auth_router import router as auth_router
from app.routers.operations_router import router as operations_router
from app.routers.traffic_router import router as traffic_router
from app.routers.detection_router import router as detection_router
from app.seed import seed_initial_data
from app.ws import traffic_websocket_endpoint

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(traffic_router)
app.include_router(operations_router)
app.include_router(detection_router)
app.add_api_websocket_route("/ws/traffic", traffic_websocket_endpoint)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "JunctionIQ FastAPI Backend",
        "mode": "demonstration",
        "controller_connected": settings.controller_connected,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
