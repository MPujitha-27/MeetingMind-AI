from sqlalchemy.orm import Session
from models.database import Task, Event, MeetingSession
from models.schemas import TaskUpdate
from datetime import datetime
from typing import Optional


# ── Session ────────────────────────────────────────────────────────────────

def create_session(db: Session, transcript: str, title: Optional[str], summary: str) -> MeetingSession:
    session = MeetingSession(
        raw_transcript=transcript,
        title=title or "Untitled Meeting",
        summary=summary,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def get_session(db: Session, session_id: int) -> Optional[MeetingSession]:
    return db.query(MeetingSession).filter(MeetingSession.id == session_id).first()


def list_sessions(db: Session) -> list[MeetingSession]:
    return db.query(MeetingSession).order_by(MeetingSession.created_at.desc()).all()


# ── Tasks ──────────────────────────────────────────────────────────────────

def bulk_create_tasks(db: Session, session_id: int, task_dicts: list[dict]) -> list[Task]:
    created = []
    seen = set()
    for td in task_dicts:
        action = td["action"].strip()
        deadline = td.get("deadline") or ""
        key = (action.lower(), deadline.lower())
        if key in seen:
            continue
        seen.add(key)

        t = Task(
            session_id=session_id,
            action=action,
            person=td.get("person"),
            deadline=td.get("deadline"),
            priority=td.get("priority", "medium"),
        )
        db.add(t)
        created.append(t)
    db.commit()
    for t in created:
        db.refresh(t)
    return created


def get_all_tasks(
    db: Session,
    priority: Optional[str] = None,
    status: Optional[str] = None,
    session_id: Optional[int] = None,
) -> list[Task]:
    q = db.query(Task)
    if priority:
        q = q.filter(Task.priority == priority)
    if status:
        q = q.filter(Task.status == status)
    if session_id:
        q = q.filter(Task.session_id == session_id)
    return q.order_by(Task.created_at.desc()).all()


def get_task(db: Session, task_id: int) -> Optional[Task]:
    return db.query(Task).filter(Task.id == task_id).first()


def update_task(db: Session, task_id: int, data: TaskUpdate) -> Optional[Task]:
    task = get_task(db, task_id)
    if not task:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    task.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task


def complete_task(db: Session, task_id: int) -> Optional[Task]:
    task = get_task(db, task_id)
    if not task:
        return None
    task.completed = True
    task.status = "completed"
    task.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task_id: int) -> bool:
    task = get_task(db, task_id)
    if not task:
        return False
    db.delete(task)
    db.commit()
    return True


# ── Events ─────────────────────────────────────────────────────────────────

def bulk_create_events(db: Session, session_id: int, event_dicts: list[dict]) -> list[Event]:
    created = []
    for ed in event_dicts:
        e = Event(
            session_id=session_id,
            description=ed["description"],
            date_str=ed.get("date_str"),
        )
        db.add(e)
        created.append(e)
    db.commit()
    for e in created:
        db.refresh(e)
    return created
