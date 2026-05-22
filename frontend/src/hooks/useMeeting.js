import { useState, useCallback } from "react";
import { analyzeTranscript, uploadTranscript } from "../utils/api";

export function useMeeting() {
  const [result,  setResult]  = useState(null);   // AnalyzeResponse
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const analyze = useCallback(async (transcript, title) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await analyzeTranscript(transcript, title);
      setResult(data);
      return data;
    } catch (err) {
      const msg = err.response?.data?.detail || "Analysis failed. Is the backend running?";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const upload = useCallback(async (file, title) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await uploadTranscript(file, title);
      setResult(data);
      return data;
    } catch (err) {
      const msg = err.response?.data?.detail || "Upload failed.";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = () => { setResult(null); setError(null); };

  return { result, loading, error, analyze, upload, reset };
}
