import hashlib
import hmac
import secrets
import time

from fastapi import APIRouter, Depends, Header, HTTPException, Path
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.db import Progress, Token, User, get_db

router = APIRouter(prefix="/api/v1")


class Credentials(BaseModel):
    email: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=8, max_length=128)


class ScoreIn(BaseModel):
    score: int = Field(ge=0, le=100)
    total: int = Field(ge=1, le=100)


def hash_password(password: str, salt: bytes) -> str:
    key = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return f"{salt.hex()}:{key.hex()}"


def sha(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def new_token(db: Session, user_id: int) -> dict:
    token = secrets.token_urlsafe(32)
    db.add(Token(token_hash=sha(token), user_id=user_id, expires_at=time.time() + 7 * 86400))
    db.commit()
    return {"token": token}


def current_user(authorization: str = Header(""), db: Session = Depends(get_db)) -> int:
    row = db.get(Token, sha(authorization.removeprefix("Bearer ")))
    if not row or row.expires_at < time.time():
        raise HTTPException(401, "Please log in")
    return row.user_id


@router.post("/auth/register")
def register(body: Credentials, db: Session = Depends(get_db)):
    user = User(email=body.email.lower(),
                password_hash=hash_password(body.password, secrets.token_bytes(16)))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "Email already registered")
    return new_token(db, user.id)


@router.post("/auth/login")
def login(body: Credentials, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email.lower()))
    if user:
        salt = bytes.fromhex(user.password_hash.split(":")[0])
        if hmac.compare_digest(hash_password(body.password, salt), user.password_hash):
            return new_token(db, user.id)
    raise HTTPException(401, "Wrong email or password")


@router.get("/progress")
def get_progress(user_id: int = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Progress).where(Progress.user_id == user_id))
    return {r.slug: {"best": r.best, "total": r.total} for r in rows}


@router.put("/progress/{slug}")
def put_progress(body: ScoreIn, slug: str = Path(max_length=80, pattern=r"^[a-z0-9-]+$"),
                 user_id: int = Depends(current_user), db: Session = Depends(get_db)):
    if body.score > body.total:
        raise HTTPException(422, "Score cannot exceed total")
    row = db.get(Progress, (user_id, slug))
    if row:
        row.best, row.total = max(row.best, body.score), body.total
    else:
        db.add(Progress(user_id=user_id, slug=slug, best=body.score, total=body.total))
    db.commit()
    return {"saved": True}