from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth, criteria, evaluations, ml, projects, ranking, usability_feedback, users

app = FastAPI(title="Validaí API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["infra"])
def health() -> dict:
    return {"status": "ok", "service": "validai-api"}


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(criteria.router)
app.include_router(projects.router)
app.include_router(ranking.router)
app.include_router(evaluations.router)
app.include_router(usability_feedback.router)
app.include_router(ml.router)
