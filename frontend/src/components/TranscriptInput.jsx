import React, { useState, useRef } from "react";
import {
  FiUploadCloud, FiEdit3, FiSend, FiRotateCcw,
  FiFileText, FiZap,
} from "react-icons/fi";

const EXAMPLE = `Ravi will prepare the project report by Friday. Anitha will collect customer feedback before Monday. The team should review the Q3 budget by end of week. Sarah must schedule a kickoff meeting urgently. Next review meeting on 15 June at 10 AM. John will send the updated slides by tomorrow evening.`;

export default function TranscriptInput({ onAnalyze, onUpload, loading }) {
  const [mode,       setMode]       = useState("paste"); // paste | upload
  const [text,       setText]       = useState("");
  const [title,      setTitle]      = useState("");
  const [file,       setFile]       = useState(null);
  const [dragOver,   setDragOver]   = useState(false);
  const fileRef = useRef(null);

  const canSubmit = mode === "paste" ? text.trim().length >= 20 : !!file;

  const handleSubmit = () => {
    if (!canSubmit || loading) return;
    if (mode === "paste") onAnalyze(text.trim(), title.trim() || undefined);
    else onUpload(file, title.trim() || undefined);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f?.name.endsWith(".txt")) { setFile(f); setMode("upload"); }
  };

  return (
    <div
      className="rounded-2xl border overflow-hidden animate-fade-in"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      {/* Header */}
      <div
        className="px-6 pt-6 pb-5 border-b"
        style={{ borderColor: "var(--border)" }}
      >
        <h2 className="font-display text-xl font-semibold" style={{ color: "var(--text)" }}>
          Analyze Meeting Transcript
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--text2)" }}>
          Paste your transcript or upload a <code className="font-mono text-xs">.txt</code> file to auto-extract minutes, tasks &amp; events.
        </p>

        {/* Mode toggle */}
        <div className="flex gap-2 mt-4">
          {[
            { id: "paste",  label: "Paste Text",    Icon: FiEdit3 },
            { id: "upload", label: "Upload .txt",   Icon: FiUploadCloud },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => { setMode(id); setFile(null); }}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all border"
              style={
                mode === id
                  ? { background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" }
                  : { background: "var(--bg2)", color: "var(--text2)", borderColor: "var(--border)" }
              }
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-4">

        {/* Title input */}
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text2)" }}>
            Meeting Title <span className="opacity-50">(optional)</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Q3 Planning Meeting"
            className="w-full rounded-lg border px-3.5 py-2 text-sm transition-all"
            style={{
              background: "var(--bg2)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          />
        </div>

        {/* PASTE MODE */}
        {mode === "paste" && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium" style={{ color: "var(--text2)" }}>
                Transcript Text
              </label>
              <button
                onClick={() => setText(EXAMPLE)}
                className="text-xs flex items-center gap-1 transition-colors"
                style={{ color: "var(--accent)" }}
              >
                <FiZap size={11} /> Load example
              </button>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={9}
              placeholder="Paste your meeting transcript here…&#10;&#10;e.g. Ravi will prepare the project report by Friday. Anitha will collect customer feedback before Monday..."
              className="w-full rounded-xl border px-4 py-3 text-sm resize-none leading-relaxed transition-all"
              style={{
                background: "var(--bg2)",
                borderColor: "var(--border)",
                color: "var(--text)",
                fontFamily: "inherit",
              }}
            />
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-xs" style={{ color: "var(--text2)" }}>
                {text.length} characters · {text.split(/\s+/).filter(Boolean).length} words
              </span>
              {text && (
                <button onClick={() => setText("")} className="text-xs" style={{ color: "var(--text2)" }}>
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* UPLOAD MODE */}
        {mode === "upload" && (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => fileRef.current?.click()}
            className="relative rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-all"
            style={{
              borderColor: dragOver ? "var(--accent)" : "var(--border)",
              background: dragOver ? "rgba(20,184,166,0.06)" : "var(--bg2)",
            }}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".txt"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f); }}
            />
            <FiFileText
              size={36}
              className="mx-auto mb-3"
              style={{ color: file ? "var(--accent)" : "var(--text2)" }}
            />
            {file ? (
              <>
                <p className="font-medium text-sm" style={{ color: "var(--text)" }}>{file.name}</p>
                <p className="text-xs mt-1" style={{ color: "var(--text2)" }}>
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </>
            ) : (
              <>
                <p className="font-medium text-sm" style={{ color: "var(--text)" }}>
                  Drop a <code className="font-mono">.txt</code> file here or{" "}
                  <span style={{ color: "var(--accent)" }}>browse</span>
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text2)" }}>Max 5 MB</p>
              </>
            )}
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || loading}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-white transition-all"
            style={{
              background: canSubmit && !loading ? "var(--accent)" : "var(--border)",
              cursor: canSubmit && !loading ? "pointer" : "not-allowed",
            }}
          >
            {loading ? (
              <>
                <Spinner />
                AI is analyzing transcript…
              </>
            ) : (
              <>
                <FiSend size={15} />
                Extract Meeting Minutes
              </>
            )}
          </button>

          {(text || file) && !loading && (
            <button
              onClick={() => { setText(""); setFile(null); setTitle(""); if (fileRef.current) fileRef.current.value = ""; }}
              className="px-3 rounded-xl border transition-all"
              style={{ borderColor: "var(--border)", color: "var(--text2)" }}
            >
              <FiRotateCcw size={15} />
            </button>
          )}
        </div>

        {/* Processing hint */}
        {loading && (
          <div
            className="rounded-xl p-4 text-sm space-y-1 border"
            style={{ background: "var(--bg2)", borderColor: "var(--border)", color: "var(--text2)" }}
          >
            <p>⏳ Generating summary with BART model…</p>
            <p>🔍 Extracting action items with spaCy NER…</p>
            <p>📅 Parsing deadlines and events…</p>
            <p className="text-xs opacity-60 pt-1">First run may take 1–2 minutes to load models.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
  );
}
