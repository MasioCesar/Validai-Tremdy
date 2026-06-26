from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, Float, Integer, String, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String, nullable=False, default="")
    role: Mapped[str] = mapped_column(String, nullable=False, default="avaliador")


class Criterion(Base):
    __tablename__ = "criteria"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    dimension: Mapped[str] = mapped_column(String, nullable=False)
    direction: Mapped[str] = mapped_column(String, nullable=False, default="benefit")
    max: Mapped[int] = mapped_column(Integer, nullable=False, default=9)
    weight: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    # JSONB: escalas linguísticas / parâmetros fuzzy futuros.
    config: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=False, default="")
    team: Mapped[str] = mapped_column(String, nullable=False, default="")
    sector: Mapped[str] = mapped_column(String, nullable=False, default="")
    stage: Mapped[str] = mapped_column(String, nullable=False, default="mvp")
    # JSONB: notas por critério (criterionId -> valor) — esquema flexível.
    scores: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    extra: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    created_at: Mapped[date] = mapped_column(Date, nullable=False, server_default=func.current_date())


class Evaluation(Base):
    __tablename__ = "evaluations"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    evaluator_id: Mapped[str] = mapped_column(String, nullable=False)
    evaluator_name: Mapped[str] = mapped_column(String, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    # JSONB: matriz de comparação AHP, pesos e snapshot do ranking (auditoria).
    pairwise: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    dimension_weights: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    consistency_ratio: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    consistent: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    ranking: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    # Decisão do comitê (ids aprovados) — base para a calibração por ML.
    outcome: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)


class UsabilityFeedback(Base):
    __tablename__ = "usability_feedback"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    user_id: Mapped[str] = mapped_column(String, nullable=False, default="anon")
    user_name: Mapped[str] = mapped_column(String, nullable=False, default="Anônimo")
    page: Mapped[str] = mapped_column(String, nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    comment: Mapped[str] = mapped_column(String, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class HistoricalDecision(Base):
    """Decisão passada simulada do comitê — base para a calibração por ML."""

    __tablename__ = "historical_decisions"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    # JSONB: notas por critério (criterionId -> valor).
    scores: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    # Veredito do comitê: aprovado (1) ou reprovado (0).
    approved: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[date] = mapped_column(Date, nullable=False, server_default=func.current_date())


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    actor_id: Mapped[str] = mapped_column(String, nullable=False, default="")
    action: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    # JSONB: payload livre (a "base não-relacional" da trilha de auditoria).
    payload: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
