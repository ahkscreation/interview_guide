from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class NoteBase(BaseModel):
    technology_id: int
    title: str = Field(..., min_length=1, max_length=250)
    slug: str | None = None
    summary: str | None = None
    content: str = Field(..., min_length=1)
    code_snippet: str | None = None
    code_language: str = "python"
    reading_time_minutes: int = Field(default=5, ge=1, le=120)
    display_order: int = 1
    is_published: bool = True


class NoteCreate(NoteBase):
    pass


class NoteUpdate(BaseModel):
    technology_id: int | None = None
    title: str | None = Field(default=None, min_length=1, max_length=250)
    slug: str | None = None
    summary: str | None = None
    content: str | None = None
    code_snippet: str | None = None
    code_language: str | None = None
    reading_time_minutes: int | None = Field(default=None, ge=1, le=120)
    display_order: int | None = None
    is_published: bool | None = None


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    technology_id: int
    technology_name: str = ""
    technology_slug: str = ""
    title: str
    slug: str
    summary: str | None
    content: str
    code_snippet: str | None
    code_language: str
    reading_time_minutes: int
    display_order: int
    is_published: bool
    created_at: datetime


class NoteSiblingOut(BaseModel):
    id: int
    title: str


class NoteDetailOut(NoteOut):
    prev_id: int | None = None
    next_id: int | None = None
    siblings: list[NoteSiblingOut] = []
