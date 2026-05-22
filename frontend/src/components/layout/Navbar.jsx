import React from "react";
import { FiSun, FiMoon, FiBookOpen } from "react-icons/fi";

export default function Navbar({ dark, onToggleDark, activeTab, onTabChange }) {
  const tabs = [
    { id: "analyze", label: "Analyze" },
    { id: "dashboard", label: "Dashboard" },
    { id: "history", label: "History" },
  ];

  return (
    <nav
      className="sticky top-0 z-50 border-b"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "var(--accent)" }}
          >
            <FiBookOpen className="text-white" size={17} />
          </div>
          <div className="leading-none">
            <span className="block font-display font-semibold text-base" style={{ color: "var(--text)" }}>
              MeetingMind
            </span>
            <span className="block text-xs" style={{ color: "var(--text2)" }}>
              AI Minutes Extractor
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div
          className="hidden sm:flex items-center rounded-lg p-1 gap-1"
          style={{ background: "var(--bg2)" }}
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onTabChange(t.id)}
              className="px-4 py-1.5 rounded-md text-sm font-medium transition-all"
              style={
                activeTab === t.id
                  ? { background: "var(--surface)", color: "var(--accent)", boxShadow: "0 1px 3px rgba(0,0,0,0.12)" }
                  : { color: "var(--text2)" }
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Dark toggle */}
        <button
          onClick={onToggleDark}
          className="w-9 h-9 rounded-lg flex items-center justify-center transition-all border"
          style={{ borderColor: "var(--border)", color: "var(--text2)" }}
          title="Toggle dark mode"
        >
          {dark ? <FiSun size={16} /> : <FiMoon size={16} />}
        </button>
      </div>

      {/* Mobile tabs */}
      <div
        className="sm:hidden flex border-t px-4 gap-0"
        style={{ borderColor: "var(--border)" }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            className="flex-1 py-2.5 text-sm font-medium transition-all border-b-2"
            style={
              activeTab === t.id
                ? { borderColor: "var(--accent)", color: "var(--accent)" }
                : { borderColor: "transparent", color: "var(--text2)" }
            }
          >
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
