"""
Export router – generates DOCX meeting minutes using python-docx.
PDF export falls back to DOCX if LibreOffice is unavailable.
"""
import io
import csv
import logging
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import Optional
from models.database import get_db, MeetingSession
from services.task_service import get_session, list_sessions

router = APIRouter()
logger = logging.getLogger(__name__)


# ── helpers ────────────────────────────────────────────────────────────────

def _get_session_or_404(db, session_id):
    s = get_session(db, session_id)
    if not s:
        raise HTTPException(404, "Session not found.")
    return s


# ── DOCX ───────────────────────────────────────────────────────────────────

def _build_docx(session: MeetingSession) -> bytes:
    try:
        from docx import Document
        from docx.shared import Pt, RGBColor, Inches
        from docx.enum.text import WD_ALIGN_PARAGRAPH
    except ImportError:
        raise HTTPException(500, "python-docx not installed. Run: pip install python-docx")

    doc = Document()

    # ── Title ──────────────────────────────────────────────────────────────
    title_para = doc.add_heading(session.title or "Meeting Minutes", level=0)
    title_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title_para.runs[0]
    run.font.color.rgb = RGBColor(0x1A, 0x1A, 0x2E)

    doc.add_paragraph(
        f"Date Generated: {datetime.utcnow().strftime('%B %d, %Y')}  |  Session #{session.id}"
    ).runs[0].italic = True
    doc.add_paragraph("")

    # ── Summary ────────────────────────────────────────────────────────────
    doc.add_heading("Meeting Summary", level=1)
    doc.add_paragraph(session.summary or "No summary available.")
    doc.add_paragraph("")

    # ── Action Items ───────────────────────────────────────────────────────
    doc.add_heading("Action Items", level=1)
    if session.tasks:
        table = doc.add_table(rows=1, cols=5)
        table.style = "Table Grid"
        hdr = table.rows[0].cells
        for i, h in enumerate(["#", "Action", "Assigned To", "Deadline", "Priority"]):
            hdr[i].text = h
            hdr[i].paragraphs[0].runs[0].bold = True

        for idx, task in enumerate(session.tasks, 1):
            row = table.add_row().cells
            row[0].text = str(idx)
            row[1].text = task.action
            row[2].text = task.person or "—"
            row[3].text = task.deadline or "—"
            row[4].text = (task.priority or "medium").capitalize()
    else:
        doc.add_paragraph("No action items detected.")

    doc.add_paragraph("")

    # ── Events ─────────────────────────────────────────────────────────────
    doc.add_heading("Follow-up Events", level=1)
    if session.events:
        for ev in session.events:
            p = doc.add_paragraph(style="List Bullet")
            p.add_run(ev.description)
            if ev.date_str:
                p.add_run(f"  [{ev.date_str}]").italic = True
    else:
        doc.add_paragraph("No follow-up events detected.")

    doc.add_paragraph("")

    # ── Raw transcript ─────────────────────────────────────────────────────
    doc.add_heading("Original Transcript", level=1)
    doc.add_paragraph(session.raw_transcript)

    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf.read()


# ── CSV fallback ───────────────────────────────────────────────────────────

def _build_csv(session: MeetingSession) -> str:
    out = io.StringIO()
    w = csv.writer(out)
    w.writerow(["Meeting", session.title, "Session ID", session.id])
    w.writerow(["Generated", datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")])
    w.writerow([])
    w.writerow(["Summary"])
    w.writerow([session.summary])
    w.writerow([])
    w.writerow(["#", "Action", "Person", "Deadline", "Priority", "Status"])
    for i, t in enumerate(session.tasks, 1):
        w.writerow([i, t.action, t.person or "", t.deadline or "", t.priority, t.status])
    w.writerow([])
    w.writerow(["Events"])
    for ev in session.events:
        w.writerow([ev.description, ev.date_str or ""])
    out.seek(0)
    return out.getvalue()


# ── Routes ─────────────────────────────────────────────────────────────────

@router.get("/export/{session_id}/docx")
def export_docx(session_id: int, db: Session = Depends(get_db)):
    session = _get_session_or_404(db, session_id)
    data = _build_docx(session)
    filename = f"meeting_minutes_{session_id}.docx"
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/export/{session_id}/csv")
def export_csv(session_id: int, db: Session = Depends(get_db)):
    session = _get_session_or_404(db, session_id)
    csv_data = _build_csv(session)
    filename = f"meeting_minutes_{session_id}.csv"
    return StreamingResponse(
        iter([csv_data]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/export")
def export_all_csv(db: Session = Depends(get_db)):
    """Export all tasks across all sessions as CSV."""
    sessions = list_sessions(db)
    out = io.StringIO()
    w = csv.writer(out)
    w.writerow(["Session", "Title", "Action", "Person", "Deadline", "Priority", "Status", "Created"])
    for s in sessions:
        for t in s.tasks:
            w.writerow([
                s.id, s.title, t.action, t.person or "",
                t.deadline or "", t.priority, t.status,
                t.created_at.strftime("%Y-%m-%d"),
            ])
    out.seek(0)
    return StreamingResponse(
        iter([out.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="all_tasks.csv"'},
    )
