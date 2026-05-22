import React, { useState, useEffect } from "react";
import Navbar from "./components/layout/Navbar";
import AnalyzePage from "./pages/AnalyzePage";
import TaskDashboard from "./components/TaskDashboard";
import HistoryPanel from "./components/HistoryPanel";
import { useMeeting } from "./hooks/useMeeting";

export default function App() {
  const [dark,          setDark]          = useState(() => localStorage.getItem("theme") === "dark");
  const [activeTab,     setActiveTab]     = useState("analyze");
  const [selectedSession, setSelectedSession] = useState(null);
  const meeting = useMeeting();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const handleAnalysisDone = () => {
    // After analysis, optionally auto-switch (kept manual so user reads results)
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <Navbar
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Page title strip */}
        <div className="mb-8 animate-fade-in">
          {activeTab === "analyze" && (
            <>
              <h1 className="font-display text-3xl font-semibold" style={{ color: "var(--text)" }}>
                Meeting Minutes Extractor
              </h1>
              <p className="text-base mt-1.5" style={{ color: "var(--text2)" }}>
                Paste a transcript or upload a file — AI extracts summaries, tasks &amp; deadlines automatically.
              </p>
            </>
          )}
          {activeTab === "dashboard" && (
            <>
              <h1 className="font-display text-3xl font-semibold" style={{ color: "var(--text)" }}>
                Action Item Dashboard
              </h1>
              <p className="text-base mt-1.5" style={{ color: "var(--text2)" }}>
                Track, edit and manage all extracted tasks across meetings.
              </p>
            </>
          )}
          {activeTab === "history" && (
            <>
              <h1 className="font-display text-3xl font-semibold" style={{ color: "var(--text)" }}>
                Meeting History
              </h1>
              <p className="text-base mt-1.5" style={{ color: "var(--text2)" }}>
                Browse past sessions and download meeting minutes.
              </p>
            </>
          )}
        </div>

        {/* Tab content */}
        {activeTab === "analyze" && (
          <AnalyzePage
            meeting={meeting}
            onGoToDashboard={() => setActiveTab("dashboard")}
          />
        )}
        {activeTab === "dashboard" && (
          <TaskDashboard selectedSession={selectedSession} />
        )}
        {activeTab === "history"   && (
          <HistoryPanel
            onSelectSession={(session) => {
              setSelectedSession(session);
              setActiveTab("dashboard");
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer
        className="border-t mt-16 py-6 text-center text-xs"
        style={{ borderColor: "var(--border)", color: "var(--text2)" }}
      >
        MeetingMind AI · Built with FastAPI + spaCy + HuggingFace Transformers + React
      </footer>
    </div>
  );
}
