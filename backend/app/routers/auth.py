from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..deps import current_user
from ..models import PasswordReset, User, now
from ..schemas import ForgotIn, ForgotOut, LoginIn, RegisterIn, ResetIn, TokenOut, UserOut, VerifyOtpIn
from ..security import hash_secret, make_token, new_otp, read_token, verify_secret

router = APIRouter(prefix="/auth", tags=["auth"])
OTP_MINUTES = 10
MAX_ATTEMPTS = 5


def _token_out(user: User) -> TokenOut:
    return TokenOut(access_token=make_token(user.id), user=UserOut.model_validate(user))


@router.post("/register", response_model=TokenOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(409, "Ya existe una cuenta con ese correo")
    user = User(name=data.name.strip(), email=email, phone=data.phone, password_hash=hash_secret(data.password), miauditos=50)
    db.add(user)
    db.commit()
    return _token_out(user)


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not verify_secret(data.password, user.password_hash):
        raise HTTPException(401, "Correo o contraseña incorrectos")
    return _token_out(user)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user


@router.post("/forgot", response_model=ForgotOut)
def forgot(data: ForgotIn, db: Session = Depends(get_db)):
    """Responde siempre igual para no revelar qué correos existen."""
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    code = None
    if user:
        code = new_otp()
        db.add(PasswordReset(user_id=user.id, code_hash=hash_secret(code), expires_at=now() + timedelta(minutes=OTP_MINUTES)))
        db.commit()
        # TODO producción: enviar `code` por correo/SMS. Nunca se devuelve fuera de DEBUG.
    return ForgotOut(dev_code=code if settings.debug else None)


@router.post("/verify-otp")
def verify_otp(data: VerifyOtpIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    reset = (
        db.scalar(
            select(PasswordReset)
            .where(PasswordReset.user_id == user.id, PasswordReset.used.is_(False))
            .order_by(PasswordReset.id.desc())
        )
        if user
        else None
    )
    expires = reset.expires_at.replace(tzinfo=reset.expires_at.tzinfo or now().tzinfo) if reset else None
    if not reset or expires < now() or reset.attempts >= MAX_ATTEMPTS:
        raise HTTPException(400, "Código inválido o expirado")
    if not verify_secret(data.code, reset.code_hash):
        reset.attempts += 1
        db.commit()
        raise HTTPException(400, "Código inválido o expirado")
    reset.used = True
    db.commit()
    return {"reset_token": make_token(user.id, purpose="reset", minutes=15)}


@router.post("/reset-password")
def reset_password(data: ResetIn, db: Session = Depends(get_db)):
    uid = read_token(data.reset_token, purpose="reset")
    user = db.get(User, uid) if uid else None
    if not user:
        raise HTTPException(400, "El enlace de recuperación expiró")
    user.password_hash = hash_secret(data.new_password)
    db.commit()
    return {"ok": True}
