import secrets
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from .config import settings

ALGO = "HS256"


def hash_secret(value: str) -> str:
    return bcrypt.hashpw(value.encode(), bcrypt.gensalt()).decode()


def verify_secret(value: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(value.encode(), hashed.encode())
    except ValueError:
        return False


def make_token(subject: int, purpose: str = "access", minutes: int | None = None) -> str:
    exp = datetime.now(timezone.utc) + (
        timedelta(minutes=minutes) if minutes else timedelta(days=settings.access_token_days)
    )
    return jwt.encode({"sub": str(subject), "purpose": purpose, "exp": exp}, settings.secret_key, algorithm=ALGO)


def read_token(token: str, purpose: str = "access") -> int | None:
    try:
        data = jwt.decode(token, settings.secret_key, algorithms=[ALGO])
    except jwt.PyJWTError:
        return None
    if data.get("purpose") != purpose:
        return None
    return int(data["sub"])


def new_otp() -> str:
    return f"{secrets.randbelow(10000):04d}"
