import { useState, useEffect, useCallback, useRef } from 'react';
import {
  DebatePhase,
  AgentResponse,
  CritiqueEntry,
  DefenseEntry,
  JudgeVerdict,
} from '@/types/debate';

const STORAGE_KEY = 'debategpt_session_v1';

interface DebateSession {
  phase: DebatePhase;
  prompt: string;
  responses: AgentResponse[];
  critiques: CritiqueEntry[];
  defenses: DefenseEntry[];
  verdict: JudgeVerdict | null;
  savedAt: number; // epoch ms — helps detect stale sessions
}

/** How long a session stays valid without any progress (24 hours) */
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function loadSession(): DebateSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: DebateSession = JSON.parse(raw);
    // Discard if older than TTL
    if (Date.now() - parsed.savedAt > SESSION_TTL_MS) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    // Restore Date objects in responses
    parsed.responses = parsed.responses.map(r => ({
      ...r,
      timestamp: new Date(r.timestamp),
    }));
    return parsed;
  } catch {
    return null;
  }
}

function saveSession(session: Omit<DebateSession, 'savedAt'>) {
  try {
    const toSave: DebateSession = { ...session, savedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // localStorage full — silently fail
  }
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export function useDebateSession() {
  // Boot from localStorage if a session exists
  const saved = useRef(loadSession());
  const prev  = saved.current;

  const [phase, setPhaseRaw]               = useState<DebatePhase>(prev?.phase ?? 'idle');
  const [prompt, setPromptRaw]             = useState<string>(prev?.prompt ?? '');
  const [responses, setResponsesRaw]       = useState<AgentResponse[]>(prev?.responses ?? []);
  const [critiques, setCritiquesRaw]       = useState<CritiqueEntry[]>(prev?.critiques ?? []);
  const [defenses, setDefensesRaw]         = useState<DefenseEntry[]>(prev?.defenses ?? []);
  const [verdict, setVerdictRaw]           = useState<JudgeVerdict | null>(prev?.verdict ?? null);

  // ── Persist to localStorage whenever any state changes ──
  useEffect(() => {
    if (phase === 'idle') return; // nothing to save
    saveSession({ phase, prompt, responses, critiques, defenses, verdict });
  }, [phase, prompt, responses, critiques, defenses, verdict]);

  // ── Wrapped setters (same API as useState) ──
  const setPhase = useCallback((p: DebatePhase) => setPhaseRaw(p), []);
  const setPrompt = useCallback((p: string) => setPromptRaw(p), []);

  // These accept both a value and a functional updater (matching React.Dispatch<SetStateAction<T>>)
  const setResponses = useCallback(
    (arg: AgentResponse[] | ((prev: AgentResponse[]) => AgentResponse[])) =>
      setResponsesRaw(arg as any),
    []
  );
  const setCritiques = useCallback(
    (arg: CritiqueEntry[] | ((prev: CritiqueEntry[]) => CritiqueEntry[])) =>
      setCritiquesRaw(arg as any),
    []
  );
  const setDefenses = useCallback(
    (arg: DefenseEntry[] | ((prev: DefenseEntry[]) => DefenseEntry[])) =>
      setDefensesRaw(arg as any),
    []
  );
  const setVerdict = useCallback((v: JudgeVerdict) => setVerdictRaw(v), []);

  // ── Hard reset: clears localStorage AND all state ──
  const resetSession = useCallback(() => {
    clearSession();
    setPhaseRaw('idle');
    setPromptRaw('');
    setResponsesRaw([]);
    setCritiquesRaw([]);
    setDefensesRaw([]);
    setVerdictRaw(null);
  }, []);

  /** True if we recovered a prior session on mount */
  const isRestoredSession = !!prev && prev.phase !== 'idle';

  return {
    phase, setPhase,
    prompt, setPrompt,
    responses, setResponses,
    critiques, setCritiques,
    defenses, setDefenses,
    verdict, setVerdict,
    resetSession,
    isRestoredSession,
  };
}
