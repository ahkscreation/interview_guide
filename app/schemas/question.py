from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

DifficultyType = Literal["beginner", "intermediate", "advanced"]


class QuestionBase(BaseModel):
    technology_id: int
    title: str = Field(..., min_length=1, max_length=350)
    slug: str | None = None
    simple_explanation: str = Field(..., min_length=1)
    code_examples: str | None = None
    code_language: str = "python"
    difficulty: DifficultyType = "beginner"
    display_order: int = 1
    is_published: bool = True
    tags: list[str] = []


class QuestionCreate(QuestionBase):
    pass


class QuestionUpdate(BaseModel):
    technology_id: int | None = None
    title: str | None = Field(default=None, min_length=1, max_length=350)
    slug: str | None = None
    simple_explanation: str | None = None
    code_examples: str | None = None
    code_language: str | None = None
    difficulty: DifficultyType | None = None
    display_order: int | None = None
    is_published: bool | None = None
    tags: list[str] | None = None


class QuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    technology_id: int
    technology_name: str = ""
    technology_slug: str = ""
    title: str
    slug: str
    simple_explanation: str
    code_examples: str | None
    code_language: str
    difficulty: str
    display_order: int
    is_published: bool
    tags: list[str] = []
    created_at: datetime


class PaginatedQuestionsOut(BaseModel):
    items: list[QuestionOut]
    total: int
    page: int
    page_size: int
