import logging
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
from models.database import get_db
from models.schemas import AnalyzeRequest, AnalyzeResponse, SessionResponse
from services.nlp_pipeline import analyze_transcript
from services.task_service import (
    create_session, bulk_create_tasks, bulk_create_events,
    list_sessions, get_session,
)

router = APIRouter()
logger = logging.getLogger(__name__)

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.post("/analyze-transcript", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest, db: Session = Depends(get_db)):
    """Analyze a pasted meeting transcript."""
    transcript = request.transcript.strip()
    if len(transcript) < 20:
        raise HTTPException(400, "Transcript is too short.")

    try:
        result  = analyze_transcript(transcript)
    except Exception as e:
        logger.error(f"NLP pipeline error: {e}")
        raise HTTPException(500, f"Analysis failed: {str(e)}")

    session = create_session(db, transcript, request.title, result["summary"])
    tasks   = bulk_create_tasks(db, session.id, result["tasks"])
    events  = bulk_create_events(db, session.id, result["events"])

    session.task_count = len(tasks)
    session.event_count = len(events)
    db.commit()
    db.refresh(session)

    return AnalyzeResponse(
        session_id  = session.id,
        title       = session.title,
        summary     = result["summary"],
        tasks       = tasks,
        events      = events,
        task_count  = len(tasks),
        event_count = len(events),
    )


@router.post("/upload-transcript", response_model=AnalyzeResponse)
async def upload_transcript(
    file:  UploadFile = File(...),
    title: Optional[str] = Form(None),
    db:    Session = Depends(get_db),
):
    """Upload a .txt transcript file."""
    if not file.filename.endswith(".txt"):
        raise HTTPException(400, "Only .txt files are supported.")

    raw = await file.read()
    if len(raw) > MAX_FILE_SIZE:
        raise HTTPException(413, "File too large. Max 5 MB.")

    transcript = raw.decode("utf-8", errors="replace").strip()
    if len(transcript) < 20:
        raise HTTPException(400, "File is empty or too short.")

    try:
        result = analyze_transcript(transcript)
    except Exception as e:
        logger.error(f"NLP pipeline error: {e}")
        raise HTTPException(500, f"Analysis failed: {str(e)}")

    session = create_session(db, transcript, title or file.filename, result["summary"])
    tasks   = bulk_create_tasks(db, session.id, result["tasks"])
    events  = bulk_create_events(db, session.id, result["events"])

    session.task_count = len(tasks)
    session.event_count = len(events)
    db.commit()
    db.refresh(session)

    return AnalyzeResponse(
        session_id  = session.id,
        title       = session.title,
        summary     = result["summary"],
        tasks       = tasks,
        events      = events,
        task_count  = len(tasks),
        event_count = len(events),
    )


@router.get("/sessions", response_model=list[SessionResponse])
def get_sessions(db: Session = Depends(get_db)):
    """List all past meeting sessions."""
    sessions = list_sessions(db)
    for session in sessions:
        session.task_count = len(session.tasks)
        session.event_count = len(session.events)
    return sessions


@router.get("/sessions/{session_id}", response_model=SessionResponse)
def get_session_detail(session_id: int, db: Session = Depends(get_db)):
    session = get_session(db, session_id)
    if not session:
        raise HTTPException(404, "Session not found.")
    session.task_count = len(session.tasks)
    session.event_count = len(session.events)
    return session
