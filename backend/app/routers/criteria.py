from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.base import get_db
from app.db.models import Criterion
from app.schemas import CriterionCreate, CriterionOut, CriterionUpdate
from app.util import new_id

router = APIRouter(prefix="/criteria", tags=["criteria"])


@router.get("", response_model=list[CriterionOut])
def list_criteria(db: Session = Depends(get_db)):
    return db.scalars(select(Criterion)).all()


@router.post("", response_model=CriterionOut, status_code=201)
def create_criterion(body: CriterionCreate, db: Session = Depends(get_db)):
    c = Criterion(
        id=new_id("c"),
        name=body.name,
        dimension=body.dimension,
        direction=body.direction,
        max=body.max,
        weight=body.weight,
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@router.patch("/{criterion_id}", response_model=CriterionOut)
def update_criterion(criterion_id: str, body: CriterionUpdate, db: Session = Depends(get_db)):
    c = db.get(Criterion, criterion_id)
    if not c:
        raise HTTPException(status_code=404, detail="Critério não encontrado")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(c, field, value)
    db.commit()
    db.refresh(c)
    return c


@router.delete("/{criterion_id}", status_code=204)
def delete_criterion(criterion_id: str, db: Session = Depends(get_db)):
    c = db.get(Criterion, criterion_id)
    if c:
        db.delete(c)
        db.commit()
