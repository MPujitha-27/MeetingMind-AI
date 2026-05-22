/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        body:    ["'Outfit'", "sans-serif"],
        mono:    ["'Fira Code'", "monospace"],
      },
      colors: {
        slate: {
          950: "#020617",
          900: "#0f172a",
          800: "#1e293b",
          750: "#243044",
          700: "#334155",
          600: "#475569",
          500: "#64748b",
          400: "#94a3b8",
          300: "#cbd5e1",
          200: "#e2e8f0",
          100: "#f1f5f9",
          50:  "#f8fafc",
        },
        teal: {
          600: "#0d9488",
          500: "#14b8a6",
          400: "#2dd4bf",
          300: "#5eead4",
          200: "#99f6e4",
          100: "#ccfbf1",
          50:  "#f0fdfa",
        },
        amber: { 500: "#f59e0b", 400: "#fbbf24", 300: "#fcd34d" },
        rose:  { 600: "#e11d48", 500: "#f43f5e", 400: "#fb7185" },
        jade:  { 500: "#22c55e", 400: "#4ade80" },
      },
      animation: {
        "fade-up":     "fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in":     "fadeIn 0.4s ease both",
        "slide-right": "slideRight 0.4s cubic-bezier(0.16,1,0.3,1) both",
        "shimmer":     "shimmer 2s linear infinite",
        "ping-slow":   "ping 2s cubic-bezier(0,0,0.2,1) infinite",
      },
      keyframes: {
        fadeUp:     { from: { opacity: 0, transform: "translateY(20px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        fadeIn:     { from: { opacity: 0 }, to: { opacity: 1 } },
        slideRight: { from: { opacity: 0, transform: "translateX(-16px)" }, to: { opacity: 1, transform: "translateX(0)" } },
        shimmer:    { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
      boxShadow: {
        "teal-glow": "0 0 20px rgba(20,184,166,0.3)",
        "card":      "0 1px 4px rgba(0,0,0,0.08), 0 6px 24px rgba(0,0,0,0.06)",
        "card-dark": "0 1px 4px rgba(0,0,0,0.5), 0 8px 32px rgba(0,0,0,0.35)",
        "inner-t":   "inset 0 1px 0 rgba(255,255,255,0.06)",
      },
    },
  },
  plugins: [],
};
