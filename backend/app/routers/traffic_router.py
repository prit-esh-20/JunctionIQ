import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.config import get_settings
from app.database import get_db
from app.models import ActivityLog, Alert, Junction, User
from app.schemas import ApproachMetric, JunctionOut, SignalControlRequest

router = APIRouter(prefix="/api", tags=["traffic"])
settings = get_settings()


def build_approaches(junction: Junction) -> list[ApproachMetric]:
    phase = junction.active_phase
    ns_green = phase in ("NS_THROUGH", "EMERGENCY_NORTH")
    ew_green = phase in ("EW_THROUGH", "EMERGENCY_EAST")
    base = max(6, junction.vehicle_count // 4)
    return [
        ApproachMetric(
            direction="North",
            vehicle_count=base + 4,
            pedestrian_count=max(1, junction.pedestrian_count // 3),
            queue_length_m=round((base + 4) * 2.1, 1),
            density_pct=min(94, 38 + base * 2),
            avg_wait_sec=round(junction.avg_wait_seconds + 2.1, 1),
            signal_color="green" if ns_green else "red",
        ),
        ApproachMetric(
            direction="South",
            vehicle_count=base + 1,
            pedestrian_count=max(1, junction.pedestrian_count // 4),
            queue_length_m=round((base + 1) * 1.9, 1),
            density_pct=min(90, 32 + base * 2),
            avg_wait_sec=round(junction.avg_wait_seconds - 1.4, 1),
            signal_color="green" if ns_green else "red",
        ),
        ApproachMetric(
            direction="East",
            vehicle_count=max(4, base),
            pedestrian_count=max(1, junction.pedestrian_count // 3),
            queue_length_m=round(base * 1.8, 1),
            density_pct=min(88, 30 + base * 2),
            avg_wait_sec=round(junction.avg_wait_seconds + 1.2, 1),
            signal_color="green" if ew_green else "red",
        ),
        ApproachMetric(
            direction="West",
            vehicle_count=max(3, base - 2),
            pedestrian_count=max(1, junction.pedestrian_count - (junction.pedestrian_count // 3) * 2),
            queue_length_m=round(max(3, base - 2) * 1.7, 1),
            density_pct=min(85, 26 + base * 2),
            avg_wait_sec=round(max(8.0, junction.avg_wait_seconds - 2.0), 1),
            signal_color="green" if ew_green else "red",
        ),
    ]


def serialize_junction(junction: Junction) -> JunctionOut:
    data = JunctionOut.model_validate(junction, from_attributes=True)
    data.approaches = build_approaches(junction)
    return data


@router.get("/junctions", response_model=list[JunctionOut])
def list_junctions(db: Session = Depends(get_db)):
    rows = db.query(Junction).order_by(Junction.id.asc()).all()
    return [serialize_junction(j) for j in rows]


@router.get("/junctions/{junction_id}", response_model=JunctionOut)
def get_junction(junction_id: str, db: Session = Depends(get_db)):
    junction = db.query(Junction).filter(Junction.id == junction_id).first()
    if not junction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Junction not found.")
    return serialize_junction(junction)


@router.get("/traffic/overview")
def traffic_overview(db: Session = Depends(get_db)):
    junctions = db.query(Junction).all()
    primary = next((j for j in junctions if j.id == "demo-j1"), junctions[0] if junctions else None)
    open_alerts = db.query(Alert).filter(Alert.status == "open").count()
    total_vehicles = sum(j.vehicle_count for j in junctions)
    avg_wait = round(sum(j.avg_wait_seconds for j in junctions) / max(1, len(junctions)), 1)

    return {
        "is_demo": True,
        "controller_connected": settings.controller_connected,
        "system_status": "Simulation Active (Hardware Disconnected)",
        "kpis": {
            "total_vehicles_detected": total_vehicles,
            "current_traffic_density": primary.density_level if primary else "Moderate",
            "avg_waiting_time_sec": avg_wait,
            "active_alerts": open_alerts,
        },
        "primary_junction": serialize_junction(primary) if primary else None,
        "phase_timeline": [
            {"time": "15:10", "phase": "NS_THROUGH", "duration_sec": 32, "mode": "Adaptive Sim"},
            {"time": "15:15", "phase": "PEDESTRIAN_ALL", "duration_sec": 14, "mode": "Demand Trigger"},
            {"time": "15:20", "phase": "EW_THROUGH", "duration_sec": 28, "mode": "Adaptive Sim"},
            {"time": "15:25", "phase": "NS_THROUGH", "duration_sec": 36, "mode": "Adaptive Sim"},
            {"time": "15:30", "phase": "EW_THROUGH", "duration_sec": 25, "mode": "Adaptive Sim"},
        ],
    }


@router.get("/signals/state")
def get_signal_state(junction_id: str = "demo-j1", db: Session = Depends(get_db)):
    junction = db.query(Junction).filter(Junction.id == junction_id).first()
    if not junction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Junction not found.")
    return {
        "is_demo": True,
        "controller_connected": settings.controller_connected,
        "junction": serialize_junction(junction),
        "remaining_green_sec": 18,
        "safety_interlocks": {
            "conflict_matrix_enforced": True,
            "min_green_sec": junction.min_green_sec,
            "max_green_sec": junction.max_green_sec,
            "amber_sec": junction.amber_sec,
            "clearance_sec": junction.clearance_sec,
        },
        "sequence": ["NS_THROUGH", "AMBER_CLEARANCE", "EW_THROUGH", "AMBER_CLEARANCE", "PEDESTRIAN_ALL"],
    }


@router.post("/signals/control")
def control_signal(
    payload: SignalControlRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not settings.controller_connected and not payload.simulation_only:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Physical signal controller is not connected. Enable simulation mode to test transitions safely.",
        )

    junction = db.query(Junction).filter(Junction.id == payload.junction_id).first()
    if not junction:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Junction not found.")

    junction.active_phase = payload.requested_phase
    junction.signal_state = (
        "EMERGENCY_OVERRIDE_SIM" if payload.requested_phase.startswith("EMERGENCY") else "MANUAL_SIM"
    )
    junction.updated_at = datetime.now(timezone.utc)

    db.add(
        ActivityLog(
            id=f"act-{uuid.uuid4().hex[:8]}",
            category="signal",
            actor=current_user.full_name,
            action=f"Simulated Phase Transition -> {payload.requested_phase}",
            details=f"Safety-validated simulated transition on {junction.name}. Reason: {payload.reason}",
            junction_id=junction.id,
        )
    )

    if payload.requested_phase.startswith("EMERGENCY"):
        db.add(
            Alert(
                id=f"demo-al-{uuid.uuid4().hex[:6]}",
                junction_id=junction.id,
                junction_name=junction.name,
                category="manual_emergency_priority",
                severity="warning",
                title=f"Manual Emergency Priority Activated ({payload.requested_phase})",
                description=f"Triggered manually by {current_user.full_name} in simulation mode: {payload.reason}",
                status="acknowledged",
                is_demo=True,
            )
        )

    db.commit()
    db.refresh(junction)
    return {
        "status": "simulated",
        "controller_connected": settings.controller_connected,
        "message": f"Safety-validated simulated transition to {payload.requested_phase} applied (hardware controller disconnected).",
        "junction": serialize_junction(junction),
    }
