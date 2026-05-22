import React, { useState } from "react";
import {
  FiCheck, FiTrash2, FiEdit3, FiSave, FiX,
  FiUser, FiCalendar, FiFlag,
} from "react-icons/fi";

const PRIORITIES = ["high", "medium", "low"];

const P_STYLE = {
  high:   { dot: "#f43f5e", bg: "rgba(244,63,94,0.1)",   text: "#f43f5e" },
  medium: { dot: "#f59e0b", bg: "rgba(245,158,11,0.1)", text: "#f59e0b" },
  low:    { dot: "#22c55e", bg: "rgba(34,197,94,0.1)",  text: "#22c55e" },
};

export default function TaskCard({ task, onComplete, onDelete, onUpdate }) {
  const [editing,   setEditing]   = useState(false);
  const [editData,  setEditData]  = useState({
    action:   task.action,
    person:   task.person   || "",
    deadline: task.deadline || "",
    priority: task.priority || "medium",
    notes:    task.notes    || "",
  });

  const p = P_STYLE[task.priority] || P_STYLE.medium;
  const done = task.completed;

  const saveEdit = async () => {
    await onUpdate(task.id, {
      action:   editData.action   || task.action,
      person:   editData.person   || null,
      deadline: editData.deadline || null,
      priority: editData.priority,
      notes:    editData.notes    || null,
    });
    setEditing(false);
  };

  const cancelEdit = () => {
    setEditData({
      action:   task.action,
      person:   task.person   || "",
      deadline: task.deadline || "",
      priority: task.priority || "medium",
      notes:    task.notes    || "",
    });
    setEditing(false);
  };

  return (
    <div
      className="rounded-2xl border overflow-hidden transition-all duration-200 animate-fade-in"
      style={{
        background:   "var(--surface)",
        borderColor:  done ? "var(--border)" : "var(--border)",
        opacity:      done ? 0.7 : 1,
        borderLeft:   `3px solid ${p.dot}`,
      }}
    >
      {editing ? (
        /* ── EDIT VIEW ─────────────────────────────────────────────────── */
        <div className="p-4 space-y-3">
          <textarea
            className="w-full rounded-lg border px-3 py-2 text-sm resize-none"
            style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--text)" }}
            rows={2}
            value={editData.action}
            onChange={(e) => setEditData((p) => ({ ...p, action: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs mb-1 block" style={{ color: "var(--text2)" }}>Person</label>
              <input
                className="w-full rounded-lg border px-3 py-1.5 text-sm"
                style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--text)" }}
                value={editData.person}
                placeholder="Assigned to"
                onChange={(e) => setEditData((p) => ({ ...p, person: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-xs mb-1 block" style={{ color: "var(--text2)" }}>Deadline</label>
              <input
                className="w-full rounded-lg border px-3 py-1.5 text-sm"
                style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--text)" }}
                value={editData.deadline}
                placeholder="e.g. Friday"
                onChange={(e) => setEditData((p) => ({ ...p, deadline: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--text2)" }}>Priority</label>
            <div className="flex gap-2">
              {PRIORITIES.map((pr) => (
                <button
                  key={pr}
                  onClick={() => setEditData((p) => ({ ...p, priority: pr }))}
                  className="px-3 py-1 rounded-lg text-xs font-medium transition-all border"
                  style={
                    editData.priority === pr
                      ? { background: P_STYLE[pr].bg, color: P_STYLE[pr].text, borderColor: P_STYLE[pr].dot }
                      : { background: "var(--bg2)", color: "var(--text2)", borderColor: "var(--border)" }
                  }
                >
                  {pr.charAt(0).toUpperCase() + pr.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--text2)" }}>Notes</label>
            <input
              className="w-full rounded-lg border px-3 py-1.5 text-sm"
              style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--text)" }}
              value={editData.notes}
              placeholder="Optional notes"
              onChange={(e) => setEditData((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              onClick={saveEdit}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium text-white"
              style={{ background: "var(--accent)" }}
            >
              <FiSave size={13} /> Save
            </button>
            <button
              onClick={cancelEdit}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm border"
              style={{ borderColor: "var(--border)", color: "var(--text2)" }}
            >
              <FiX size={13} /> Cancel
            </button>
          </div>
        </div>
      ) : (
        /* ── READ VIEW ─────────────────────────────────────────────────── */
        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* Complete toggle */}
            <button
              onClick={() => !done && onComplete(task.id)}
              className="w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all"
              style={{
                borderColor: done ? "var(--accent)" : "var(--border)",
                background:  done ? "var(--accent)" : "transparent",
              }}
              title={done ? "Completed" : "Mark complete"}
            >
              {done && <FiCheck size={11} className="text-white" />}
            </button>

            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-medium leading-snug"
                style={{
                  color: done ? "var(--text2)" : "var(--text)",
                  textDecoration: done ? "line-through" : "none",
                }}
              >
                {task.action}
              </p>

              <div className="flex flex-wrap gap-3 mt-2">
                {task.person && (
                  <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text2)" }}>
                    <FiUser size={11} style={{ color: "var(--accent)" }} /> {task.person}
                  </span>
                )}
                {task.deadline && (
                  <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text2)" }}>
                    <FiCalendar size={11} style={{ color: "var(--accent)" }} /> {task.deadline}
                  </span>
                )}
                <span
                  className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                  style={{ background: p.bg, color: p.text }}
                >
                  <FiFlag size={10} />
                  {(task.priority || "medium").charAt(0).toUpperCase() + (task.priority || "medium").slice(1)}
                </span>
                {done && (
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{ background: "rgba(20,184,166,0.1)", color: "var(--accent)" }}
                  >
                    ✓ Done
                  </span>
                )}
              </div>

              {task.notes && (
                <p className="text-xs mt-1.5 italic" style={{ color: "var(--text2)" }}>
                  {task.notes}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-1 shrink-0">
              {!done && (
                <button
                  onClick={() => setEditing(true)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center border transition-all"
                  style={{ borderColor: "var(--border)", color: "var(--text2)" }}
                  title="Edit"
                >
                  <FiEdit3 size={13} />
                </button>
              )}
              <button
                onClick={() => onDelete(task.id)}
                className="w-7 h-7 rounded-lg flex items-center justify-center border transition-all"
                style={{ borderColor: "var(--border)", color: "var(--text2)" }}
                title="Delete"
              >
                <FiTrash2 size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
