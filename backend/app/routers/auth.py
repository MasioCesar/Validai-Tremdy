from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.base import get_db
from app.db.models import User
from app.schemas import LoginIn, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=UserOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email.ilike(body.email)))
    if not user:
        # Modo demo: cai no primeiro usuário se o e-mail não existir.
        user = db.scalar(select(User))
    if not user:
        raise HTTPException(status_code=404, detail="Nenhum usuário cadastrado")
    return user
