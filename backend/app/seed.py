"""Popula o banco com os dados base (usuários, critérios e projetos).

Mantém os mesmos ids do mock do front para uma transição transparente.
Rodar:  python -m app.seed
"""

from datetime import date

USERS = [
    {"id": "u1", "name": "Ana Lima", "email": "ana@tremdy.com", "role": "admin"},
    {"id": "u2", "name": "Bruno Souza", "email": "bruno@gedai.ufal.br", "role": "avaliador"},
    {"id": "u3", "name": "Carla Mendes", "email": "carla@incubadora.org", "role": "gestor"},
]

CRITERIA = [
    {"id": "c1", "name": "Nível de prontidão tecnológica (TRL)", "dimension": "TRL", "direction": "benefit", "max": 9},
    {"id": "c2", "name": "Diferencial / inovação técnica", "dimension": "TRL", "direction": "benefit", "max": 9},
    {"id": "c3", "name": "Impacto ambiental positivo", "dimension": "ESG", "direction": "benefit", "max": 9},
    {"id": "c4", "name": "Impacto social", "dimension": "ESG", "direction": "benefit", "max": 9},
    {"id": "c5", "name": "Potencial de receita", "dimension": "Financeiro", "direction": "benefit", "max": 9},
    {"id": "c6", "name": "Necessidade de investimento", "dimension": "Financeiro", "direction": "cost", "max": 9},
    {"id": "c7", "name": "Experiência da equipe", "dimension": "Equipe", "direction": "benefit", "max": 9},
    {"id": "c8", "name": "Complementaridade do time", "dimension": "Equipe", "direction": "benefit", "max": 9},
]

PROJECTS = [
    {"id": "p1", "name": "AgroSense", "description": "Sensores IoT para irrigação inteligente no semiárido.",
     "team": "Equipe de 4 — eng. agrônoma + 2 devs + comercial", "sector": "AgroTech", "stage": "mvp",
     "scores": {"c1": 6, "c2": 7, "c3": 8, "c4": 6, "c5": 7, "c6": 5, "c7": 6, "c8": 7}, "created_at": date(2026, 5, 12)},
    {"id": "p2", "name": "EducaAI", "description": "Tutor adaptativo com IA para reforço escolar público.",
     "team": "Equipe de 3 — pedagoga + 2 devs", "sector": "EdTech", "stage": "tracao",
     "scores": {"c1": 7, "c2": 8, "c3": 4, "c4": 9, "c5": 6, "c6": 4, "c7": 8, "c8": 6}, "created_at": date(2026, 5, 20)},
    {"id": "p3", "name": "ReciclaJá", "description": "Marketplace de logística reversa para cooperativas.",
     "team": "Equipe de 5 — gestão + ops + 2 devs + design", "sector": "CleanTech", "stage": "mvp",
     "scores": {"c1": 5, "c2": 5, "c3": 9, "c4": 8, "c5": 5, "c6": 6, "c7": 5, "c8": 6}, "created_at": date(2026, 6, 1)},
    {"id": "p4", "name": "SaúdeConecta", "description": "Telemonitoramento de pacientes crônicos via app.",
     "team": "Equipe de 4 — médico + 2 devs + UX", "sector": "HealthTech", "stage": "escala",
     "scores": {"c1": 8, "c2": 7, "c3": 5, "c4": 8, "c5": 8, "c6": 7, "c7": 9, "c8": 8}, "created_at": date(2026, 6, 8)},
]


def run() -> None:
    from sqlalchemy import delete

    from app.db.base import SessionLocal
    from app.db.models import AuditLog, Criterion, Evaluation, Project, User

    db = SessionLocal()
    try:
        db.execute(delete(Evaluation))
        db.execute(delete(AuditLog))
        db.execute(delete(Project))
        db.execute(delete(Criterion))
        db.execute(delete(User))
        db.add_all([User(**u) for u in USERS])
        db.add_all([Criterion(**c) for c in CRITERIA])
        db.add_all([Project(**p) for p in PROJECTS])
        db.commit()
        print(f"Seed OK: {len(USERS)} usuários, {len(CRITERIA)} critérios, {len(PROJECTS)} projetos")
    finally:
        db.close()


if __name__ == "__main__":
    run()
