from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class TechnologyBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    slug: str | None = None
    short_description: str = Field(..., min_length=1, max_length=300)
    description: str | None = None
    icon: str = "Code2"
    difficulty_range: str = "Beginner to Advanced"
    display_order: int = 1
    is_published: bool = True
    is_popular: bool = False


class TechnologyCreate(TechnologyBase):
    pass


class TechnologyUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    slug: str | None = None
    short_description: str | None = Field(default=None, min_length=1, max_length=300)
    description: str | None = None
    icon: str | None = None
    difficulty_range: str | None = None
    display_order: int | None = None
    is_published: bool | None = None
    is_popular: bool | None = None


class TechnologyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    short_description: str
    description: str | None
    icon: str
    difficulty_range: str
    display_order: int
    is_published: bool
    is_popular: bool
    question_count: int = 0
    note_count: int = 0
    created_at: datetime


class TechnologyDetailOut(TechnologyOut):
    pass
