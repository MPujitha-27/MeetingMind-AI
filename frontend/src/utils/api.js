import axios from "axios";

const BASE = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

const api = axios.create({ baseURL: BASE, timeout: 180_000 });

/* ── Transcript ─────────────────────────────────────────────────────────── */
export const analyzeTranscript = (transcript, title) =>
  api.post("/analyze-transcript", { transcript, title });

export const uploadTranscript = (file, title) => {
  const form = new FormData();
  form.append("file", file);
  if (title) form.append("title", title);
  return api.post("/upload-transcript", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const fetchSessions = () => api.get("/sessions");
export const fetchSession  = (id) => api.get(`/sessions/${id}`);

/* ── Tasks ──────────────────────────────────────────────────────────────── */
export const fetchTasks   = (params = {}) => api.get("/tasks", { params });
export const updateTask   = (id, data)   => api.put(`/tasks/${id}`, data);
export const deleteTask   = (id)         => api.delete(`/tasks/${id}`);
export const completeTask = (id)         => api.patch(`/tasks/${id}/complete`);

/* ── Export ─────────────────────────────────────────────────────────────── */
export const exportDocx = (sessionId) =>
  window.open(`${BASE}/export/${sessionId}/docx`, "_blank");

export const exportCsv = (sessionId) =>
  window.open(`${BASE}/export/${sessionId}/csv`, "_blank");

export const exportAllCsv = () =>
  window.open(`${BASE}/export`, "_blank");

export default api;
