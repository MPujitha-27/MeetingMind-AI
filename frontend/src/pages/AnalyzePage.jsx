import React from "react";
import TranscriptInput from "../components/TranscriptInput";
import ResultPanel from "../components/ResultPanel";

export default function AnalyzePage({ meeting, onGoToDashboard }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Left: Input */}
      <div>
        <TranscriptInput
          onAnalyze={meeting.analyze}
          onUpload={meeting.upload}
          loading={meeting.loading}
        />

        {/* Error */}
        {meeting.error && (
          <div
            className="mt-4 rounded-xl border p-4 text-sm animate-fade-in"
            style={{
              background: "rgba(244,63,94,0.08)",
              borderColor: "#f43f5e",
              color: "#f43f5e",
            }}
          >
            ⚠️ {meeting.error}
          </div>
        )}
      </div>

      {/* Right: Results */}
      <div>
        {meeting.result ? (
          <ResultPanel result={meeting.result} onGoToDashboard={onGoToDashboard} />
        ) : (
          <div
            className="rounded-2xl border p-10 text-center h-full flex flex-col items-center justify-center gap-4"
            style={{ background: "var(--surface)", borderColor: "var(--border)", minHeight: 360 }}
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{ background: "var(--bg2)" }}
            >
              📝
            </div>
            <div>
              <p className="font-display font-semibold text-lg" style={{ color: "var(--text)" }}>
                Results appear here
              </p>
              <p className="text-sm mt-1 max-w-xs" style={{ color: "var(--text2)" }}>
                Paste or upload a meeting transcript, then click <strong>Extract Meeting Minutes</strong>.
              </p>
            </div>
            <div
              className="mt-2 rounded-xl p-4 text-left text-xs w-full max-w-sm border"
              style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--text2)" }}
            >
              <p className="font-medium mb-2" style={{ color: "var(--text)" }}>What gets extracted:</p>
              <ul className="space-y-1">
                {["📋 Meeting summary", "✅ Action items", "👤 Assigned persons", "📅 Deadlines & dates", "🔴 Task priority", "📆 Follow-up events"].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
