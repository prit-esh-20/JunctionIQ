from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.auth import hash_password
from app.models import ActivityLog, Alert, Junction, SystemSettings, User


def seed_initial_data(db: Session) -> None:
    if not db.query(User).filter(User.email == "operator@junctioniq.demo").first():
        demo_user = User(
            full_name="Aarav Mehta",
            email="operator@junctioniq.demo",
            password_hash=hash_password("JunctionIQ#2026"),
            role="Lead Traffic Operator (Demo)",
            organization="JunctionIQ Prototype Lab",
        )
        db.add(demo_user)

    if db.query(Junction).count() == 0:
        now = datetime.now(timezone.utc)
        junctions = [
            Junction(
                id="demo-j1",
                name="Demo Junction 01 — Four-Way Prototype",
                location="Configured Demonstration Intersection (Simulated CCTV)",
                status="simulation",
                is_demo=True,
                active_phase="NS_THROUGH",
                signal_state="ADAPTIVE_SIM",
                density_level="Moderate",
                vehicle_count=46,
                pedestrian_count=11,
                avg_wait_seconds=23.4,
                min_green_sec=12,
                max_green_sec=55,
                amber_sec=3,
                clearance_sec=2,
                updated_at=now,
            ),
            Junction(
                id="demo-j2",
                name="Demo Junction 02 — High-Density North Corridor",
                location="SUMO / Synthetic Scenario Node (Demonstration)",
                status="simulation",
                is_demo=True,
                active_phase="EW_THROUGH",
                signal_state="ADAPTIVE_SIM",
                density_level="Elevated",
                vehicle_count=68,
                pedestrian_count=14,
                avg_wait_seconds=31.8,
                min_green_sec=15,
                max_green_sec=60,
                amber_sec=3,
                clearance_sec=2,
                updated_at=now - timedelta(minutes=2),
            ),
            Junction(
                id="demo-j3",
                name="Demo Junction 03 — Pedestrian Crosswalk Focus",
                location="Offline Video Testbench (Demonstration)",
                status="standby",
                is_demo=True,
                active_phase="PEDESTRIAN_ALL",
                signal_state="STANDBY_SIM",
                density_level="Low",
                vehicle_count=22,
                pedestrian_count=19,
                avg_wait_seconds=16.2,
                min_green_sec=10,
                max_green_sec=45,
                amber_sec=3,
                clearance_sec=2,
                updated_at=now - timedelta(minutes=8),
            ),
        ]
        db.add_all(junctions)

    if db.query(Alert).count() == 0:
        now = datetime.now(timezone.utc)
        alerts = [
            Alert(
                id="demo-al-101",
                junction_id="demo-j1",
                junction_name="Demo Junction 01 — Four-Way Prototype",
                category="high_congestion",
                severity="warning",
                title="Elevated Northbound Queue (Demo Scenario)",
                description="Simulated vehicle queue exceeded 32 m on North approach during demonstration playback.",
                status="open",
                is_demo=True,
                created_at=now - timedelta(minutes=11),
            ),
            Alert(
                id="demo-al-102",
                junction_id="demo-j1",
                junction_name="Demo Junction 01 — Four-Way Prototype",
                category="pedestrian_crossing",
                severity="info",
                title="Pedestrian Demand Triggered (Demo)",
                description="11 pedestrians detected at West crosswalk wait zone; adaptive pedestrian interval queued.",
                status="acknowledged",
                is_demo=True,
                created_at=now - timedelta(minutes=28),
            ),
            Alert(
                id="demo-al-103",
                junction_id="demo-j2",
                junction_name="Demo Junction 02 — High-Density North Corridor",
                category="stop_line_violation",
                severity="warning",
                title="Stop-Line Crossing Event (Demo Clip)",
                description="Tracked bounding box crossed stop-line polygon during amber clearance interval in test video.",
                status="open",
                is_demo=True,
                created_at=now - timedelta(minutes=45),
            ),
            Alert(
                id="demo-al-104",
                junction_id="demo-j1",
                junction_name="Demo Junction 01 — Four-Way Prototype",
                category="system_connection_failure",
                severity="info",
                title="Hardware Controller Not Connected",
                description="ESP32 / MQTT signal controller is running in software simulation mode; live field actuation disabled.",
                status="open",
                is_demo=True,
                created_at=now - timedelta(hours=2),
            ),
        ]
        db.add_all(alerts)

    if db.query(ActivityLog).count() == 0:
        now = datetime.now(timezone.utc)
        logs = [
            ActivityLog(
                id="act-1",
                category="system",
                actor="JunctionIQ Engine",
                action="Initialized Demonstration Environment",
                details="Loaded demo junction profiles and simulated CV telemetry stream (no physical hardware connected).",
                junction_id="demo-j1",
                created_at=now - timedelta(hours=2),
            ),
            ActivityLog(
                id="act-2",
                category="signal",
                actor="Adaptive Controller (Sim)",
                action="Extended NS_THROUGH Green Interval",
                details="Simulated adaptive allocation extended North-South phase to 34s based on queue density.",
                junction_id="demo-j1",
                created_at=now - timedelta(minutes=19),
            ),
            ActivityLog(
                id="act-3",
                category="alert",
                actor="Aarav Mehta",
                action="Acknowledged Pedestrian Demand Event",
                details="Verified demo pedestrian crossing trigger at West crosswalk.",
                junction_id="demo-j1",
                created_at=now - timedelta(minutes=14),
            ),
            ActivityLog(
                id="act-4",
                category="config",
                actor="Aarav Mehta",
                action="Verified Safety Timing Bounds",
                details="Confirmed min_green=12s, max_green=55s, amber=3s, clearance=2s.",
                junction_id="demo-j1",
                created_at=now - timedelta(minutes=7),
            ),
        ]
        db.add_all(logs)

    if db.query(SystemSettings).count() == 0:
        db.add(SystemSettings(id=1))

    db.commit()
