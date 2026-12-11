
from pathlib import Path
from ultralytics import YOLO
from PIL import Image
import io

MODEL_PATH = Path(__file__).resolve().parents[2] / "models" / "best.pt"

CLASS_NAMES = {
    0: "car",
    1: "bus",
    2: "truck",
    3: "motorcycle",
    4: "bicycle",
    5: "autorickshaw",
}


class VehicleDetectionService:
    def __init__(self):
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

        self.model = YOLO(str(MODEL_PATH))

    def detect(self, image_bytes: bytes):
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        results = self.model.predict(
            source=image,
            imgsz=640,
            conf=0.25,
            device="cpu",
            verbose=False,
        )

        detections = []
        counts = {name: 0 for name in CLASS_NAMES.values()}

        for result in results:
            for box in result.boxes:
                class_id = int(box.cls.item())
                confidence = float(box.conf.item())
                coordinates = box.xyxy[0].tolist()

                class_name = CLASS_NAMES.get(class_id, "unknown")

                if class_name == "unknown":
                    continue

                counts[class_name] += 1

                detections.append({
                    "class_id": class_id,
                    "class_name": class_name,
                    "confidence": round(confidence, 4),
                    "bounding_box": [
                        round(float(value), 2)
                        for value in coordinates
                    ],
                })

        return {
            "model": "YOLO11s",
            "total_vehicles": len(detections),
            "vehicle_counts": counts,
            "detections": detections,
        }


vehicle_detection_service = VehicleDetectionService()
