from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from models.database import get_db
from models.schemas import TaskResponse, TaskUpdate
from services.task_service import (
    get_all_tasks, get_task, update_task, complete_task, delete_task,
)

router = APIRouter()


@router.get("/tasks", response_model=list[TaskResponse])
def list_tasks(
    priority:   Optional[str] = Query(None),
    status:     Optional[str] = Query(None),
    session_id: Optional[int] = Query(None),
    meeting_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    session_id = session_id or meeting_id
    return get_all_tasks(db, priority=priority, status=status, session_id=session_id)


@router.put("/tasks/{task_id}", response_model=TaskResponse)
def update(task_id: int, data: TaskUpdate, db: Session = Depends(get_db)):
    task = update_task(db, task_id, data)
    if not task:
        raise HTTPException(404, "Task not found.")
    return task


@router.delete("/tasks/{task_id}")
def delete(task_id: int, db: Session = Depends(get_db)):
    if not delete_task(db, task_id):
        raise HTTPException(404, "Task not found.")
    return {"message": "Task deleted.", "id": task_id}


@router.patch("/tasks/{task_id}/complete", response_model=TaskResponse)
def mark_complete(task_id: int, db: Session = Depends(get_db)):
    task = complete_task(db, task_id)
    if not task:
        raise HTTPException(404, "Task not found.")
    return task
