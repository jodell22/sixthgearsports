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
};

const AdminContext = createContext<Ctx | null>(null);

export function useAdmin(): Ctx {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, seedState);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [resetSeq, setResetSeq] = useState(0);
  const resetSeqRef = useRef(0);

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

  // Save every change. Only this browser holds it; nothing is sent to a server.
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors.
    }
  }, [state, ready]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    dispatch({ type: "reset" });
    resetSeqRef.current += 1;
    setResetSeq(resetSeqRef.current);
    setNotice("Demo reset. Sample data and the Sixth Gear view are back.");
  }, []);

  return <AdminContext.Provider value={{ state, dispatch, ready, resetDemo, resetSeq, resetSeqRef, notice }}>{children}</AdminContext.Provider>;
}
