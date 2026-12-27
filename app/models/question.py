from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Table,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


question_tags = Table(
    "question_tags",
    Base.metadata,
    Column("question_id", ForeignKey("questions.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
)


class Tag(Base):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(90), unique=True, index=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    questions = relationship("Question", secondary=question_tags, back_populates="tags")


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    technology_id: Mapped[int] = mapped_column(
        ForeignKey("technologies.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(350), nullable=False)
    slug: Mapped[str] = mapped_column(String(380), nullable=False)
    simple_explanation: Mapped[str] = mapped_column(Text, nullable=False)
    code_examples: Mapped[str | None] = mapped_column(Text, nullable=True)
    code_language: Mapped[str] = mapped_column(String(40), default="python", nullable=False)
    difficulty: Mapped[str] = mapped_column(String(30), default="beginner", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow
    )

    technology = relationship("Technology", back_populates="questions")
    tags = relationship("Tag", secondary=question_tags, back_populates="questions")

    __table_args__ = (
        UniqueConstraint("technology_id", "slug", name="uq_question_tech_slug"),
        Index("ix_questions_tech_diff_pub", "technology_id", "difficulty", "is_published"),
    )
