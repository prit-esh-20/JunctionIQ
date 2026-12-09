from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field, model_validator


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    organization: str
    created_at: datetime

    model_config = {"from_attributes": True}


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=1, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)


class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    organization: str = Field(min_length=2, max_length=120)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ApproachMetric(BaseModel):
    direction: Literal["North", "South", "East", "West"]
    vehicle_count: int
    pedestrian_count: int
    queue_length_m: float
    density_pct: int
    avg_wait_sec: float
    signal_color: Literal["green", "amber", "red"]


class JunctionOut(BaseModel):
    id: str
    name: str
    location: str
    status: str
    is_demo: bool
    active_phase: str
    signal_state: str
    density_level: str
    vehicle_count: int
    pedestrian_count: int
    avg_wait_seconds: float
    min_green_sec: int
    max_green_sec: int
    amber_sec: int
    clearance_sec: int
    updated_at: datetime
    approaches: list[ApproachMetric] = []


class SignalControlRequest(BaseModel):
    junction_id: str
    requested_phase: Literal["NS_THROUGH", "EW_THROUGH", "PEDESTRIAN_ALL", "EMERGENCY_NORTH", "EMERGENCY_EAST"]
    reason: str = Field(min_length=3, max_length=240)
    simulation_only: bool = True


class AlertOut(BaseModel):
    id: str
    junction_id: str
    junction_name: str
    category: str
    severity: str
    title: str
    description: str
    status: str
    is_demo: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ActivityOut(BaseModel):
    id: str
    category: str
    actor: str
    action: str
    details: str
    junction_id: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class SystemSettingsSchema(BaseModel):
    data_source_mode: Literal["demo", "api"] = "demo"
    primary_junction_id: str = "demo-j1"
    refresh_interval_sec: int = Field(ge=2, le=60, default=5)
    notify_congestion: bool = True
    notify_violations: bool = True
    notify_system_health: bool = True
    min_green_sec: int = Field(ge=5, le=45, default=12)
    max_green_sec: int = Field(ge=20, le=120, default=55)
    amber_sec: int = Field(ge=2, le=6, default=3)
    clearance_sec: int = Field(ge=1, le=5, default=2)

    @model_validator(mode="after")
    def validate_timings(self):
        if self.min_green_sec >= self.max_green_sec:
            raise ValueError("min_green_sec must be strictly less than max_green_sec")
        return self


class ContactRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    organization: str = Field(default="", max_length=160)
    topic: str = Field(min_length=2, max_length=120)
    message: str = Field(min_length=10, max_length=2000)
