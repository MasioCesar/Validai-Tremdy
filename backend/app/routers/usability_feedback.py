from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.base import get_db
from app.db.models import UsabilityFeedback
from app.schemas import UsabilityFeedbackCreate, UsabilityFeedbackOut
from app.util import new_id

router = APIRouter(prefix="/usability-feedback", tags=["usability feedback"])


@router.get("", response_model=list[UsabilityFeedbackOut])
def list_usability_feedback(db: Session = Depends(get_db)):
    return db.scalars(
        select(UsabilityFeedback).order_by(UsabilityFeedback.created_at.desc())
    ).all()


@router.post("", response_model=UsabilityFeedbackOut, status_code=201)
def create_usability_feedback(body: UsabilityFeedbackCreate, db: Session = Depends(get_db)):
    comment = body.comment.strip()
    if not 1 <= body.rating <= 5:
        raise HTTPException(status_code=422, detail="rating deve estar entre 1 e 5")
    if not comment:
        raise HTTPException(status_code=422, detail="comment é obrigatório")

    feedback = UsabilityFeedback(
        id=new_id("f"),
        user_id=body.user_id,
        user_name=body.user_name,
        page=body.page,
        rating=body.rating,
        comment=comment,
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback
