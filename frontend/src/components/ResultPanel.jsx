import React from "react";
import {
  FiFileText, FiCheckSquare, FiCalendar, FiDownload, FiArrowRight,
} from "react-icons/fi";
import { exportDocx, exportCsv } from "../utils/api";

const PRIORITY_COLORS = {
  high:   { dot: "#f43f5e", bg: "rgba(244,63,94,0.1)",   text: "#f43f5e" },
  medium: { dot: "#f59e0b", bg: "rgba(245,158,11,0.1)", text: "#f59e0b" },
  low:    { dot: "#22c55e", bg: "rgba(34,197,94,0.1)",  text: "#22c55e" },
};

function PriorityBadge({ priority = "medium" }) {
  const c = PRIORITY_COLORS[priority] || PRIORITY_COLORS.medium;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium"
      style={{ background: c.bg, color: c.text }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.dot }} />
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  );
}

function SectionHeader({ icon: Icon, title, count }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center"
        style={{ background: "rgba(20,184,166,0.15)" }}
      >
        <Icon size={14} style={{ color: "var(--accent)" }} />
      </div>
      <h3 className="font-display font-semibold text-base" style={{ color: "var(--text)" }}>
        {title}
      </h3>
      {count !== undefined && (
        <span
          className="ml-auto text-xs font-mono px-2 py-0.5 rounded-full"
          style={{ background: "var(--bg2)", color: "var(--text2)" }}
        >
          {count}
        </span>
      )}
    </div>
  );
}

export default function ResultPanel({ result, onGoToDashboard }) {
  if (!result) return null;

  const { session_id, title, summary, tasks, events, task_count, event_count } = result;

  return (
    <div className="space-y-5 stagger">

      {/* Header bar */}
      <div
        className="rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div>
          <p className="text-xs font-medium mb-0.5" style={{ color: "var(--accent)" }}>
            Analysis Complete · Session #{session_id}
          </p>
          <h2 className="font-display text-lg font-semibold" style={{ color: "var(--text)" }}>
            {title || "Meeting Minutes"}
          </h2>
          <p className="text-sm mt-1" style={{ color: "var(--text2)" }}>
            {task_count} action item{task_count !== 1 ? "s" : ""} · {event_count} event{event_count !== 1 ? "s" : ""} extracted
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => exportDocx(session_id)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border transition-all"
            style={{ borderColor: "var(--border)", color: "var(--text2)" }}
          >
            <FiDownload size={14} /> DOCX
          </button>
          <button
            onClick={() => exportCsv(session_id)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border transition-all"
            style={{ borderColor: "var(--border)", color: "var(--text2)" }}
          >
            <FiDownload size={14} /> CSV
          </button>
          <button
            onClick={onGoToDashboard}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-white transition-all"
            style={{ background: "var(--accent)" }}
          >
            Dashboard <FiArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Summary */}
      <div
        className="rounded-2xl border p-5"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <SectionHeader icon={FiFileText} title="Meeting Summary" />
        <p
          className="text-sm leading-relaxed italic"
          style={{ color: "var(--text2)", borderLeft: "3px solid var(--accent)", paddingLeft: "1rem" }}
        >
          {summary}
        </p>
      </div>

      {/* Action Items */}
      <div
        className="rounded-2xl border p-5"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <SectionHeader icon={FiCheckSquare} title="Action Items" count={task_count} />

        {tasks.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--text2)" }}>No action items detected.</p>
        ) : (
          <div className="space-y-3">
            {tasks.map((task, i) => (
              <div
                key={task.id}
                className="rounded-xl border p-4 transition-all"
                style={{ borderColor: "var(--border)", background: "var(--bg2)" }}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-medium shrink-0 mt-0.5"
                    style={{ background: "var(--surface)", color: "var(--text2)" }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium" style={{ color: "var(--text)" }}>
                      {task.action}
                    </p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs" style={{ color: "var(--text2)" }}>
                      {task.person && (
                        <span className="flex items-center gap-1">
                          <span style={{ color: "var(--accent)" }}>👤</span> {task.person}
                        </span>
                      )}
                      {task.deadline && (
                        <span className="flex items-center gap-1">
                          <span>📅</span> {task.deadline}
                        </span>
                      )}
                    </div>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Events */}
      {events.length > 0 && (
        <div
          className="rounded-2xl border p-5"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <SectionHeader icon={FiCalendar} title="Follow-up Events" count={event_count} />
          <div className="space-y-2.5">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center gap-3 rounded-xl border p-3.5"
                style={{ borderColor: "var(--border)", background: "var(--bg2)" }}
              >
                <span className="text-lg">📋</span>
                <div>
                  <p className="text-sm" style={{ color: "var(--text)" }}>{ev.description}</p>
                  {ev.date_str && (
                    <p className="text-xs mt-0.5" style={{ color: "var(--accent)" }}>
                      📅 {ev.date_str}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
