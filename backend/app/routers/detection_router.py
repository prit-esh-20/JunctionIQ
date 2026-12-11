
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool

from app.services.vehicle_detection import vehicle_detection_service

router = APIRouter(
    prefix="/api/detection",
    tags=["Vehicle Detection"],
)


@router.get("/health")
def detection_health():
    return {
        "status": "ok",
        "model": "YOLO11s",
        "classes": list(vehicle_detection_service.model.names.values()),
    }


@router.post("/image")
async def detect_vehicles(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image file.",
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty.",
        )

    try:
        result = await run_in_threadpool(
            vehicle_detection_service.detect,
            image_bytes,
        )
        return result

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Vehicle detection failed: {str(exc)}",
        ) from exc

    finally:
        await file.close()
