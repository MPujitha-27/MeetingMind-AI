import React, { useEffect, useState } from "react";
import { FiClock, FiChevronRight, FiDownload, FiRefreshCw } from "react-icons/fi";
import { fetchSessions, exportDocx, exportCsv } from "../utils/api";

function SessionRow({ session, onView }) {
  const date = new Date(session.created_at);
  const fmt  = date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div
      className="rounded-2xl border p-4 flex items-center gap-4 hover:border-teal-400 transition-all cursor-pointer"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: "rgba(20,184,166,0.1)" }}
      >
        <FiClock size={16} style={{ color: "var(--accent)" }} />
      </div>

      <div className="flex-1 min-w-0" onClick={onView}>
        <p className="font-medium text-sm truncate" style={{ color: "var(--text)" }}>
          {session.title || "Untitled Meeting"}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--text2)" }}>
          {fmt} · {session.task_count ?? session.tasks?.length ?? 0} tasks · {session.event_count ?? session.events?.length ?? 0} events
        </p>
      </div>

      <div className="flex gap-1.5 shrink-0">
        <button
          onClick={(e) => { e.stopPropagation(); exportDocx(session.id); }}
          className="px-2.5 py-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all"
          style={{ borderColor: "var(--border)", color: "var(--text2)" }}
          title="Download DOCX"
        >
          <FiDownload size={11} /> DOCX
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); exportCsv(session.id); }}
          className="px-2.5 py-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all"
          style={{ borderColor: "var(--border)", color: "var(--text2)" }}
          title="Download CSV"
        >
          <FiDownload size={11} /> CSV
        </button>
        <button
          onClick={onView}
          className="w-7 h-7 rounded-lg border flex items-center justify-center transition-all"
          style={{ borderColor: "var(--border)", color: "var(--text2)" }}
        >
          <FiChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

export default function HistoryPanel({ onSelectSession }) {
  const [sessions, setSessions] = useState([]);
  const [loading,  setLoading]  = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await fetchSessions();
      setSessions(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold" style={{ color: "var(--text)" }}>
            Past Meetings
          </h2>
          <p className="text-sm mt-0.5" style={{ color: "var(--text2)" }}>
            {sessions.length} session{sessions.length !== 1 ? "s" : ""} analyzed
          </p>
        </div>
        <button
          onClick={load}
          className="w-8 h-8 rounded-lg border flex items-center justify-center"
          style={{ borderColor: "var(--border)", color: "var(--text2)" }}
        >
          <FiRefreshCw size={13} />
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}
        </div>
      ) : sessions.length === 0 ? (
        <div
          className="rounded-2xl border p-12 text-center"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <p className="font-display font-semibold" style={{ color: "var(--text)" }}>No meetings yet</p>
          <p className="text-sm mt-1" style={{ color: "var(--text2)" }}>
            Analyze your first transcript to see it here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 stagger">
          {sessions.map((s) => (
            <SessionRow
              key={s.id}
              session={s}
              onView={() => onSelectSession && onSelectSession(s)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
