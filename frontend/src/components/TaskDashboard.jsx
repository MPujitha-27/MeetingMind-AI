import React, { useState, useMemo } from "react";
import { FiSearch, FiFilter, FiDownload, FiRefreshCw, FiInbox } from "react-icons/fi";
import TaskCard from "./TaskCard";
import { useTasks } from "../hooks/useTasks";
import { exportAllCsv } from "../utils/api";

const PRIORITIES = ["all", "high", "medium", "low"];
const STATUSES   = ["all", "pending", "completed"];

function StatPill({ label, value, color }) {
  return (
    <div
      className="rounded-xl border p-3 text-center"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div className="text-2xl font-display font-semibold" style={{ color }}>
        {value}
      </div>
      <div className="text-xs mt-0.5" style={{ color: "var(--text2)" }}>{label}</div>
    </div>
  );
}

export default function TaskDashboard({ selectedSession }) {
  const [search,    setSearch]    = useState("");
  const [priority,  setPriority]  = useState("all");
  const [status,    setStatus]    = useState("all");
  const [showAll,   setShowAll]   = useState(false);

  const shouldLoad = showAll || Boolean(selectedSession?.id);

  const filters = useMemo(() => {
    const f = {};
    if (priority !== "all") f.priority = priority;
    if (status   !== "all") f.status   = status;
    if (!showAll && selectedSession?.id) f.meeting_id = selectedSession.id;
    return f;
  }, [priority, status, showAll, selectedSession?.id]);

  const { tasks, loading, error, reload, handleComplete, handleDelete, handleUpdate } = useTasks(filters, shouldLoad);

  const filtered = useMemo(() => {
    if (!search.trim()) return tasks;
    const q = search.toLowerCase();
    return tasks.filter(
      (t) =>
        t.action?.toLowerCase().includes(q) ||
        t.person?.toLowerCase().includes(q) ||
        t.deadline?.toLowerCase().includes(q),
    );
  }, [tasks, search]);

  const stats = useMemo(() => ({
    total:     tasks.length,
    high:      tasks.filter((t) => t.priority === "high").length,
    medium:    tasks.filter((t) => t.priority === "medium").length,
    low:       tasks.filter((t) => t.priority === "low").length,
    pending:   tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  }), [tasks]);

  const selectedLabel = showAll
    ? "Showing tasks for all meetings"
    : selectedSession
    ? `Showing tasks for: ${selectedSession.title || "Untitled Meeting"}`
    : "No meeting selected. Choose one from the History tab.";

  const FilterBtn = ({ options, current, onChange }) => (
    <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: "var(--border)" }}>
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className="px-3 py-1.5 text-xs font-medium transition-all capitalize"
          style={
            current === opt
              ? { background: "var(--accent)", color: "#fff" }
              : { background: "var(--surface)", color: "var(--text2)" }
          }
        >
          {opt}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-5">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-sm mb-2" style={{ color: "var(--text2)" }}>
            {selectedLabel}
          </div>
          {selectedSession && (
            <div className="text-xs" style={{ color: "var(--text2)" }}>
              Select a meeting in History to filter tasks, or toggle all meetings below.
            </div>
          )}
        </div>
        {selectedSession && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="rounded-lg border px-3 py-2 text-xs font-medium"
            style={{ borderColor: "var(--border)", color: "var(--text2)" }}
          >
            {showAll ? "Show selected meeting only" : "Show all meetings"}
          </button>
        )}
      </div>

      {(!selectedSession && !showAll) ? (
        <div
          className="rounded-2xl border p-10 text-center"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <p className="font-display text-lg font-semibold" style={{ color: "var(--text)" }}>
            No meeting selected
          </p>
          <p className="text-sm mt-2" style={{ color: "var(--text2)" }}>
            Choose a session from the History tab to view that meeting's task dashboard.
          </p>
        </div>
      ) : (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatPill label="Total Tasks"    value={stats.total}     color="var(--text)" />
            <StatPill label="High Priority"  value={stats.high}      color="#f43f5e" />
            <StatPill label="Medium Priority" value={stats.medium}   color="#22c55e" />
            <StatPill label="Low Priority"   value={stats.low}       color="#0ea5e9" />
            <StatPill label="Pending"        value={stats.pending}   color="#f59e0b" />
            <StatPill label="Completed"      value={stats.completed} color="var(--accent)" />
          </div>

          {/* Controls */}
          <div
            className="rounded-2xl border p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            {/* Search */}
            <div className="relative flex-1 min-w-0 w-full">
              <FiSearch
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text2)" }}
              />
              <input
                type="text"
                placeholder="Search tasks, people, deadlines…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border pl-8 pr-3 py-2 text-sm"
                style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--text)" }}
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text2)" }}>
                <FiFilter size={12} /> Priority:
              </div>
              <FilterBtn options={PRIORITIES} current={priority} onChange={setPriority} />

              <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text2)" }}>
                Status:
              </div>
              <FilterBtn options={STATUSES} current={status} onChange={setStatus} />

              <button
                onClick={reload}
                className="w-8 h-8 rounded-lg border flex items-center justify-center transition-all"
                style={{ borderColor: "var(--border)", color: "var(--text2)" }}
                title="Refresh"
              >
                <FiRefreshCw size={13} />
              </button>

              <button
                onClick={exportAllCsv}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                style={{ borderColor: "var(--border)", color: "var(--text2)" }}
              >
                <FiDownload size={12} /> Export CSV
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              className="rounded-xl border p-4 text-sm"
              style={{ background: "rgba(244,63,94,0.08)", borderColor: "#f43f5e", color: "#f43f5e" }}
            >
              {error}
            </div>
          )}

          {/* Task list */}
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton h-20 rounded-2xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="rounded-2xl border p-16 text-center"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <FiInbox size={40} className="mx-auto mb-4" style={{ color: "var(--border)" }} />
              <p className="font-display font-semibold text-lg" style={{ color: "var(--text)" }}>
                {tasks.length === 0 ? "No tasks yet" : "No matching tasks"}
              </p>
              <p className="text-sm mt-1" style={{ color: "var(--text2)" }}>
                {tasks.length === 0
                  ? "Analyze a transcript to extract action items."
                  : "Try adjusting your filters or search query."}
              </p>
            </div>
          ) : (
            <div className="space-y-3 stagger">
              {filtered.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onComplete={handleComplete}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
