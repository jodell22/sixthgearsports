"use client";

import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type MutableRefObject } from "react";
import { STORAGE_KEY, parseSaved, reducer, seedState, type Action, type DemoState } from "@/lib/admin-demo";

type Ctx = {
  state: DemoState;
  dispatch: Dispatch<Action>;
  /** True once the browser's saved state has been read. */
  ready: boolean;
  resetDemo: () => void;
  /** Increments on every Reset demo so local screen state can remount. */
  resetSeq: number;
  /** Synchronous reset generation, readable during unmount/blur after Reset demo. */
  resetSeqRef: MutableRefObject<number>;
  notice: string;
  undoNotice: (() => void) | null;
  announce: (text: string, undoState?: DemoState) => void;
};

const AdminContext = createContext<Ctx | null>(null);

export function useAdmin(): Ctx {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}

function stripPhotos(state: DemoState): DemoState {
  const strip = (list: DemoState["rosters"]["home"]) => list.map((p) => ({ ...p, photoDataUrl: null }));
  return {
    ...state,
    rosters: {
      ...state.rosters,
      home: strip(state.rosters.home),
      away: strip(state.rosters.away),
      publishedHome: strip(state.rosters.publishedHome),
      publishedAway: strip(state.rosters.publishedAway),
    },
  };
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, seedState);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [undoState, setUndoState] = useState<DemoState | null>(null);
  const [resetSeq, setResetSeq] = useState(0);
  const resetSeqRef = useRef(0);
  const quotaWarned = useRef(false);

  // Read saved demo state once, after hydration, so the server HTML matches the first client render.
  useEffect(() => {
    try {
      const saved = parseSaved(window.localStorage.getItem(STORAGE_KEY));
      if (saved) dispatch({ type: "load", state: saved });
    } catch {
      // Storage can be blocked (private mode). The demo still works for this page view.
    }
    setReady(true);
  }, []);

  // Another tab (fan program or admin) may have saved. Stay in sync without a server.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const saved = parseSaved(event.newValue);
      if (saved) dispatch({ type: "load", state: saved });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Save every change. Only this browser holds it; nothing is sent to a server.
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      quotaWarned.current = false;
    } catch {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stripPhotos(state)));
        if (!quotaWarned.current) {
          quotaWarned.current = true;
          setNotice("This browser is out of storage. Photos stay for this visit only and clear when you leave.");
        }
      } catch {
        // Ignore storage errors. The demo still works for this page view.
      }
    }
  }, [state, ready]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => {
      setNotice("");
      setUndoState(null);
    }, 6000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const announce = useCallback((text: string, previous?: DemoState) => {
    setNotice(text);
    setUndoState(previous ?? null);
  }, []);

  const undoNotice = useCallback(() => {
    if (!undoState) return;
    dispatch({ type: "load", state: undoState });
    setUndoState(null);
    setNotice("Undone.");
  }, [undoState]);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    dispatch({ type: "reset" });
    resetSeqRef.current += 1;
    setResetSeq(resetSeqRef.current);
    setUndoState(null);
    setNotice("Demo reset. Sample data and the Sixth Gear view are back.");
  }, []);

  return (
    <AdminContext.Provider
      value={{ state, dispatch, ready, resetDemo, resetSeq, resetSeqRef, notice, undoNotice: undoState ? undoNotice : null, announce }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function demoIsDirty(state: DemoState): boolean {
  return JSON.stringify(state) !== JSON.stringify(seedState());
}
