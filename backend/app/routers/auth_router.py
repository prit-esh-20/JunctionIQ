import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.auth import create_access_token, get_current_user, hash_password, verify_password
from app.database import get_db
from app.models import ActivityLog, User
from app.schemas import (
    AuthResponse,
    ForgotPasswordRequest,
    LoginRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    UserOut,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email_normalized = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == email_normalized).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists.")

    user = User(
        full_name=payload.full_name.strip(),
        email=email_normalized,
        password_hash=hash_password(payload.password),
        role="Traffic Operator",
        organization="JunctionIQ Prototype Workspace",
    )
    db.add(user)
    db.add(
        ActivityLog(
            id=f"act-{uuid.uuid4().hex[:8]}",
            category="user",
            actor=user.full_name,
            action="Account Registered",
            details=f"New operator account created for {user.email}.",
        )
    )
    db.commit()
    db.refresh(user)
    return AuthResponse(access_token=create_access_token(user), user=UserOut.model_validate(user))


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email_normalized = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email_normalized).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")

    db.add(
        ActivityLog(
            id=f"act-{uuid.uuid4().hex[:8]}",
            category="user",
            actor=user.full_name,
            action="Operator Signed In",
            details=f"Authenticated session started for {user.email}.",
        )
    )
    db.commit()
    return AuthResponse(access_token=create_access_token(user), user=UserOut.model_validate(user))


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    email_normalized = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email_normalized).first()
    if user:
        db.add(
            ActivityLog(
                id=f"act-{uuid.uuid4().hex[:8]}",
                category="user",
                actor=user.email,
                action="Password Reset Requested",
                details="Reset request logged. Outbound SMTP email delivery is not configured in this prototype.",
            )
        )
        db.commit()
    return {
        "status": "accepted",
        "email_delivery_configured": False,
        "message": "If an account exists for that email, a reset request has been logged. Note: outbound SMTP email delivery is not configured in this local prototype.",
    }


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)


@router.patch("/profile", response_model=UserOut)
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.full_name = payload.full_name.strip()
    current_user.organization = payload.organization.strip()
    db.add(
        ActivityLog(
            id=f"act-{uuid.uuid4().hex[:8]}",
            category="user",
            actor=current_user.full_name,
            action="Updated Operator Profile",
            details=f"Profile updated for {current_user.email}.",
        )
    )
    db.commit()
    db.refresh(current_user)
    return UserOut.model_validate(current_user)
