import { useCallback, useEffect, useState } from "react";
import { dayKey } from "./daily";

const STORAGE_KEY = "daily-deck:progress";

interface ProgressState {
  day: string;
  /** packId -> highest question index reached (number answered) */
  packs: Record<string, number>;
}

function load(): ProgressState {
  const today = dayKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressState;
      if (parsed.day === today) return parsed;
    }
  } catch {
    // ignore malformed storage
  }
  return { day: today, packs: {} };
}

/** Tracks per-pack daily progress, resetting automatically each day. */
export function useProgress() {
  const [state, setState] = useState<ProgressState>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage may be unavailable; progress is best-effort
    }
  }, [state]);

  const setPackProgress = useCallback((packId: string, answered: number) => {
    setState((prev) => {
      const current = prev.packs[packId] ?? 0;
      if (answered <= current) return prev;
      return { ...prev, packs: { ...prev.packs, [packId]: answered } };
    });
  }, []);

  const resetPack = useCallback((packId: string) => {
    setState((prev) => ({
      ...prev,
      packs: { ...prev.packs, [packId]: 0 },
    }));
  }, []);

  return { progress: state.packs, setPackProgress, resetPack };
}
