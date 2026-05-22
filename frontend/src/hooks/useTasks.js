import { useState, useCallback, useEffect } from "react";
import { fetchTasks, updateTask, deleteTask, completeTask } from "../utils/api";

export function useTasks(filters = {}, enabled = true) {
  const [tasks,   setTasks]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const load = useCallback(async () => {
    if (!enabled) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data } = await fetchTasks(filters);
      setTasks(data);
      setError(null);
    } catch {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters), enabled]); // eslint-disable-line

  useEffect(() => {
    if (enabled) {
      load();
    } else {
      setTasks([]);
      setError(null);
      setLoading(false);
    }
  }, [load, enabled]);

  const inject = (newTasks) =>
    setTasks((prev) => {
      const ids = new Set(prev.map((t) => t.id));
      return [...newTasks.filter((t) => !ids.has(t.id)), ...prev];
    });

  const handleComplete = async (id) => {
    try {
      const { data } = await completeTask(id);
      setTasks((p) => p.map((t) => (t.id === id ? data : t)));
    } catch { setError("Could not complete task."); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      setTasks((p) => p.filter((t) => t.id !== id));
    } catch { setError("Could not delete task."); }
  };

  const handleUpdate = async (id, payload) => {
    try {
      const { data } = await updateTask(id, payload);
      setTasks((p) => p.map((t) => (t.id === id ? data : t)));
      return data;
    } catch { setError("Could not update task."); }
  };

  return { tasks, loading, error, reload: load, inject, handleComplete, handleDelete, handleUpdate };
}
