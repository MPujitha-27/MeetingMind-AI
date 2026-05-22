from sqlalchemy import (
    create_engine, Column, Integer, String,
    Boolean, DateTime, Text, ForeignKey, text,
)
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./meeting_minutes.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def ensure_db_schema():
    with engine.connect() as conn:
        if engine.dialect.name == "sqlite":
            result = conn.execute(text("PRAGMA table_info(meeting_sessions)"))
            cols = {row[1] for row in result}
            if "task_count" not in cols:
                conn.execute(text("ALTER TABLE meeting_sessions ADD COLUMN task_count INTEGER DEFAULT 0"))
            if "event_count" not in cols:
                conn.execute(text("ALTER TABLE meeting_sessions ADD COLUMN event_count INTEGER DEFAULT 0"))


# ── MeetingSession ─────────────────────────────────────────────────────────

class MeetingSession(Base):
    """Stores one analyzed meeting transcript."""
    __tablename__ = "meeting_sessions"

    id              = Column(Integer, primary_key=True, index=True)
    title           = Column(String(300), nullable=True, default="Untitled Meeting")
    raw_transcript  = Column(Text, nullable=False)
    summary         = Column(Text, nullable=True)
    task_count      = Column(Integer, default=0)
    event_count     = Column(Integer, default=0)
    created_at      = Column(DateTime, default=datetime.utcnow)

    tasks  = relationship("Task",  back_populates="session", cascade="all, delete-orphan")
    events = relationship("Event", back_populates="session", cascade="all, delete-orphan")


# ── Task ───────────────────────────────────────────────────────────────────

class Task(Base):
    """Extracted action item from a meeting."""
    __tablename__ = "tasks"

    id          = Column(Integer, primary_key=True, index=True)
    session_id  = Column(Integer, ForeignKey("meeting_sessions.id"), nullable=False)
    action      = Column(String(500), nullable=False)
    person      = Column(String(200), nullable=True)
    deadline    = Column(String(200), nullable=True)
    priority    = Column(String(50),  default="medium")   # high | medium | low
    status      = Column(String(50),  default="pending")  # pending | completed
    completed   = Column(Boolean, default=False)
    notes       = Column(Text, nullable=True)
    created_at  = Column(DateTime, default=datetime.utcnow)
    updated_at  = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    session = relationship("MeetingSession", back_populates="tasks")


# ── Event ──────────────────────────────────────────────────────────────────

class Event(Base):
    """Follow-up meeting or event detected in transcript."""
    __tablename__ = "events"

    id          = Column(Integer, primary_key=True, index=True)
    session_id  = Column(Integer, ForeignKey("meeting_sessions.id"), nullable=False)
    description = Column(String(500), nullable=False)
    date_str    = Column(String(200), nullable=True)
    created_at  = Column(DateTime, default=datetime.utcnow)

    session = relationship("MeetingSession", back_populates="events")


# ── DB dependency ──────────────────────────────────────────────────────────

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
