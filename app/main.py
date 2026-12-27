from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, limiter
from app.api.routes import auth, dashboard, notes, questions, technologies
from app.core.config import get_settings
from app.core.database import SessionLocal
from app.core.logging import setup_logging

settings = get_settings()
logger = setup_logging()


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.get("/", tags=["Health"])
    def root():
        return {
            "service": settings.APP_NAME,
            "docs": "/docs",
            "health": f"{settings.API_V1_PREFIX}/health",
        }

    @app.get(f"{settings.API_V1_PREFIX}/health", tags=["Health"])
    def health_check(db: Session = Depends(get_db)):
        db.execute(text("SELECT 1"))
        return {"status": "ok", "environment": settings.ENVIRONMENT}

    app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
    app.include_router(dashboard.router, prefix=settings.API_V1_PREFIX)
    app.include_router(technologies.router, prefix=settings.API_V1_PREFIX)
    app.include_router(questions.router, prefix=settings.API_V1_PREFIX)
    app.include_router(notes.router, prefix=settings.API_V1_PREFIX)

    logger.info("FastAPI application initialized (%s)", settings.ENVIRONMENT)
    return app


app = create_app()
