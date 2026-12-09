from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), default="Traffic Operator", nullable=False)
    organization: Mapped[str] = mapped_column(String(120), default="JunctionIQ Evaluation Lab", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)


class Junction(Base):
    __tablename__ = "junctions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    location: Mapped[str] = mapped_column(String(200), nullable=False)
    status: Mapped[str] = mapped_column(String(40), default="simulation", nullable=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    active_phase: Mapped[str] = mapped_column(String(64), default="NS_THROUGH", nullable=False)
    signal_state: Mapped[str] = mapped_column(String(32), default="ADAPTIVE_SIM", nullable=False)
    density_level: Mapped[str] = mapped_column(String(32), default="Moderate", nullable=False)
    vehicle_count: Mapped[int] = mapped_column(Integer, default=42, nullable=False)
    pedestrian_count: Mapped[int] = mapped_column(Integer, default=9, nullable=False)
    avg_wait_seconds: Mapped[float] = mapped_column(Float, default=24.5, nullable=False)
    min_green_sec: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    max_green_sec: Mapped[int] = mapped_column(Integer, default=55, nullable=False)
    amber_sec: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    clearance_sec: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    junction_id: Mapped[str] = mapped_column(String(64), ForeignKey("junctions.id"), nullable=False)
    junction_name: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    severity: Mapped[str] = mapped_column(String(32), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="open", nullable=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    category: Mapped[str] = mapped_column(String(48), nullable=False)
    actor: Mapped[str] = mapped_column(String(120), nullable=False)
    action: Mapped[str] = mapped_column(String(200), nullable=False)
    details: Mapped[str] = mapped_column(Text, nullable=False)
    junction_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)


class SystemSettings(Base):
    __tablename__ = "system_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    data_source_mode: Mapped[str] = mapped_column(String(32), default="demo", nullable=False)
    primary_junction_id: Mapped[str] = mapped_column(String(64), default="demo-j1", nullable=False)
    refresh_interval_sec: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    notify_congestion: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    notify_violations: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    notify_system_health: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    min_green_sec: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    max_green_sec: Mapped[int] = mapped_column(Integer, default=55, nullable=False)
    amber_sec: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    clearance_sec: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)


class ContactInquiry(Base):
    __tablename__ = "contact_inquiries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    organization: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    topic: Mapped[str] = mapped_column(String(120), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
