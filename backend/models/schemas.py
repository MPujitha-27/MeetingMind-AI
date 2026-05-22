from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ── Event schemas ──────────────────────────────────────────────────────────

class EventBase(BaseModel):
    description: str
    date_str: Optional[str] = None

class EventResponse(EventBase):
    id: int
    session_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ── Task schemas ───────────────────────────────────────────────────────────

class TaskBase(BaseModel):
    action: str
    person: Optional[str] = None
    deadline: Optional[str] = None
    priority: Optional[str] = "medium"
    notes: Optional[str] = None

class TaskUpdate(BaseModel):
    action: Optional[str] = None
    person: Optional[str] = None
    deadline: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class TaskResponse(TaskBase):
    id: int
    session_id: int
    status: str
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ── Session schemas ────────────────────────────────────────────────────────

class SessionResponse(BaseModel):
    id: int
    title: Optional[str]
    raw_transcript: str
    summary: Optional[str]
    task_count: int
    event_count: int
    created_at: datetime
    tasks: List[TaskResponse] = []
    events: List[EventResponse] = []

    class Config:
        from_attributes = True


# ── Analysis request/response ──────────────────────────────────────────────

class AnalyzeRequest(BaseModel):
    transcript: str = Field(..., min_length=10, description="Raw meeting transcript text")
    title: Optional[str] = Field(None, description="Optional meeting title")

class AnalyzeResponse(BaseModel):
    session_id: int
    title: Optional[str]
    summary: str
    tasks: List[TaskResponse]
    events: List[EventResponse]
    task_count: int
    event_count: int
