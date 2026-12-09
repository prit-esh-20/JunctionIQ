import csv
import io
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.database import get_db
from app.models import ActivityLog, Alert, ContactInquiry, Junction, SystemSettings, User
from app.schemas import ActivityOut, AlertOut, ContactRequest, SystemSettingsSchema

router = APIRouter(prefix="/api", tags=["operations"])


@router.get("/analytics")
def get_analytics(
    range_key: str = Query(default="24h", alias="range"),
    approach: str = Query(default="All"),
    db: Session = Depends(get_db),
):
    multiplier = {"1h": 0.4, "6h": 0.75, "24h": 1.0, "7d": 1.45}.get(range_key, 1.0)
    approach_factor = {"All": 1.0, "North": 0.31, "South": 0.25, "East": 0.24, "West": 0.20}.get(approach, 1.0)

    hourly = [
        {"slot": "06:00", "vehicles": int(95 * multiplier * approach_factor), "waitSec": 14.2, "queueM": 11.4, "pedestrians": 12},
        {"slot": "08:00", "vehicles": int(210 * multiplier * approach_factor), "waitSec": 28.5, "queueM": 26.8, "pedestrians": 34},
        {"slot": "10:00", "vehicles": int(164 * multiplier * approach_factor), "waitSec": 21.0, "queueM": 19.2, "pedestrians": 26},
        {"slot": "12:00", "vehicles": int(178 * multiplier * approach_factor), "waitSec": 23.4, "queueM": 21.5, "pedestrians": 38},
        {"slot": "14:00", "vehicles": int(156 * multiplier * approach_factor), "waitSec": 19.8, "queueM": 17.6, "pedestrians": 24},
        {"slot": "16:00", "vehicles": int(202 * multiplier * approach_factor), "waitSec": 26.9, "queueM": 24.9, "pedestrians": 31},
        {"slot": "18:00", "vehicles": int(228 * multiplier * approach_factor), "waitSec": 31.2, "queueM": 29.4, "pedestrians": 42},
        {"slot": "20:00", "vehicles": int(134 * multiplier * approach_factor), "waitSec": 17.6, "queueM": 14.1, "pedestrians": 19},
    ]

    by_approach = [
        {"approach": "North", "densityPct": 62, "vehicles": int(420 * multiplier), "avgWaitSec": 25.4},
        {"approach": "South", "densityPct": 51, "vehicles": int(348 * multiplier), "avgWaitSec": 21.2},
        {"approach": "East", "densityPct": 47, "vehicles": int(312 * multiplier), "avgWaitSec": 23.8},
        {"approach": "West", "densityPct": 39, "vehicles": int(265 * multiplier), "avgWaitSec": 18.9},
    ]
    if approach != "All":
        by_approach = [row for row in by_approach if row["approach"] == approach]

    phase_distribution = [
        {"phase": "NS_THROUGH", "sharePct": 44, "avgDurationSec": 33},
        {"phase": "EW_THROUGH", "sharePct": 36, "avgDurationSec": 27},
        {"phase": "PEDESTRIAN_ALL", "sharePct": 12, "avgDurationSec": 14},
        {"phase": "CLEARANCE_AMBER", "sharePct": 8, "avgDurationSec": 5},
    ]

    return {
        "is_demo": True,
        "range": range_key,
        "approach": approach,
        "trends": hourly,
        "by_approach": by_approach,
        "phase_distribution": phase_distribution,
    }


@router.get("/alerts", response_model=list[AlertOut])
def list_alerts(
    severity: str | None = None,
    category: str | None = None,
    alert_status: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
):
    query = db.query(Alert)
    if severity and severity != "all":
        query = query.filter(Alert.severity == severity)
    if category and category != "all":
        query = query.filter(Alert.category == category)
    if alert_status and alert_status != "all":
        query = query.filter(Alert.status == alert_status)
    return query.order_by(Alert.created_at.desc()).all()


@router.post("/alerts/{alert_id}/acknowledge", response_model=AlertOut)
def acknowledge_alert(
    alert_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found.")
    alert.status = "acknowledged"
    db.add(
        ActivityLog(
            id=f"act-{uuid.uuid4().hex[:8]}",
            category="alert",
            actor=current_user.full_name,
            action=f"Acknowledged Alert {alert.id}",
            details=alert.title,
            junction_id=alert.junction_id,
        )
    )
    db.commit()
    db.refresh(alert)
    return alert


@router.post("/alerts/{alert_id}/resolve", response_model=AlertOut)
def resolve_alert(
    alert_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found.")
    alert.status = "resolved"
    db.add(
        ActivityLog(
            id=f"act-{uuid.uuid4().hex[:8]}",
            category="alert",
            actor=current_user.full_name,
            action=f"Resolved Alert {alert.id}",
            details=alert.title,
            junction_id=alert.junction_id,
        )
    )
    db.commit()
    db.refresh(alert)
    return alert


@router.get("/activity", response_model=list[ActivityOut])
def list_activity(category: str | None = None, db: Session = Depends(get_db)):
    query = db.query(ActivityLog)
    if category and category != "all":
        query = query.filter(ActivityLog.category == category)
    return query.order_by(ActivityLog.created_at.desc()).limit(100).all()


@router.get("/settings", response_model=SystemSettingsSchema)
def get_system_settings(db: Session = Depends(get_db)):
    row = db.query(SystemSettings).filter(SystemSettings.id == 1).first()
    if not row:
        row = SystemSettings(id=1)
        db.add(row)
        db.commit()
        db.refresh(row)
    return SystemSettingsSchema(
        data_source_mode=row.data_source_mode,  # type: ignore[arg-type]
        primary_junction_id=row.primary_junction_id,
        refresh_interval_sec=row.refresh_interval_sec,
        notify_congestion=row.notify_congestion,
        notify_violations=row.notify_violations,
        notify_system_health=row.notify_system_health,
        min_green_sec=row.min_green_sec,
        max_green_sec=row.max_green_sec,
        amber_sec=row.amber_sec,
        clearance_sec=row.clearance_sec,
    )


@router.put("/settings", response_model=SystemSettingsSchema)
def update_system_settings(
    payload: SystemSettingsSchema,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(SystemSettings).filter(SystemSettings.id == 1).first()
    if not row:
        row = SystemSettings(id=1)
        db.add(row)

    row.data_source_mode = payload.data_source_mode
    row.primary_junction_id = payload.primary_junction_id
    row.refresh_interval_sec = payload.refresh_interval_sec
    row.notify_congestion = payload.notify_congestion
    row.notify_violations = payload.notify_violations
    row.notify_system_health = payload.notify_system_health
    row.min_green_sec = payload.min_green_sec
    row.max_green_sec = payload.max_green_sec
    row.amber_sec = payload.amber_sec
    row.clearance_sec = payload.clearance_sec
    row.updated_at = datetime.now(timezone.utc)

    primary_junction = db.query(Junction).filter(Junction.id == payload.primary_junction_id).first()
    if primary_junction:
        primary_junction.min_green_sec = payload.min_green_sec
        primary_junction.max_green_sec = payload.max_green_sec
        primary_junction.amber_sec = payload.amber_sec
        primary_junction.clearance_sec = payload.clearance_sec

    db.add(
        ActivityLog(
            id=f"act-{uuid.uuid4().hex[:8]}",
            category="config",
            actor=current_user.full_name,
            action="Updated System & Signal Settings",
            details=f"Mode={payload.data_source_mode}, Green=[{payload.min_green_sec}s..{payload.max_green_sec}s], Amber={payload.amber_sec}s, Clearance={payload.clearance_sec}s",
            junction_id=payload.primary_junction_id,
        )
    )
    db.commit()
    return payload


@router.get("/reports/summary")
def report_summary(date_from: str = "2026-12-02", date_to: str = "2026-12-09", db: Session = Depends(get_db)):
    junctions = db.query(Junction).all()
    alerts = db.query(Alert).all()
    return {
        "is_demo": True,
        "date_from": date_from,
        "date_to": date_to,
        "summary": {
            "total_observed_vehicles": 1345,
            "mean_wait_time_sec": 23.8,
            "peak_period": "17:30 - 18:45 (Demo Profile)",
            "total_alerts_logged": len(alerts),
            "configured_junctions": len(junctions),
        },
        "approaches": [
            {"approach": "North", "vehicles": 420, "avg_queue_m": 24.5, "avg_wait_sec": 25.4, "congestion_index": "Elevated"},
            {"approach": "South", "vehicles": 348, "avg_queue_m": 19.2, "avg_wait_sec": 21.2, "congestion_index": "Moderate"},
            {"approach": "East", "vehicles": 312, "avg_queue_m": 18.6, "avg_wait_sec": 23.8, "congestion_index": "Moderate"},
            {"approach": "West", "vehicles": 265, "avg_queue_m": 14.8, "avg_wait_sec": 18.9, "congestion_index": "Low"},
        ],
        "alerts_breakdown": [
            {"category": "high_congestion", "count": sum(1 for a in alerts if a.category == "high_congestion")},
            {"category": "pedestrian_crossing", "count": sum(1 for a in alerts if a.category == "pedestrian_crossing")},
            {"category": "stop_line_violation", "count": sum(1 for a in alerts if a.category == "stop_line_violation")},
            {"category": "system_connection_failure", "count": sum(1 for a in alerts if a.category == "system_connection_failure")},
        ],
    }


@router.get("/reports/export")
def export_report_csv(date_from: str = "2026-12-02", date_to: str = "2026-12-09"):
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Dataset Notice", "JunctionIQ Demonstration Report (Not Real-World Deployment Data)"])
    writer.writerow(["Date Range", f"{date_from} to {date_to}"])
    writer.writerow([])
    writer.writerow(["Approach", "Observed Vehicles (Demo)", "Avg Queue Length (m)", "Avg Wait Time (s)", "Congestion Level"])
    writer.writerow(["North", 420, 24.5, 25.4, "Elevated"])
    writer.writerow(["South", 348, 19.2, 21.2, "Moderate"])
    writer.writerow(["East", 312, 18.6, 23.8, "Moderate"])
    writer.writerow(["West", 265, 14.8, 18.9, "Low"])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=junctioniq-demo-report-{date_from}-to-{date_to}.csv"},
    )


@router.post("/contact", status_code=status.HTTP_201_CREATED)
def submit_contact(payload: ContactRequest, db: Session = Depends(get_db)):
    inquiry = ContactInquiry(
        name=payload.name.strip(),
        email=payload.email.strip().lower(),
        organization=payload.organization.strip(),
        topic=payload.topic.strip(),
        message=payload.message.strip(),
    )
    db.add(inquiry)
    db.commit()
    return {"status": "received", "message": "Your message has been recorded in the JunctionIQ prototype backend."}
