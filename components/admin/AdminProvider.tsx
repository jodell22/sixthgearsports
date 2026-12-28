"use client";

import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type MutableRefObject } from "react";
import { LEGACY_STORAGE_KEYS, STORAGE_KEY, parseSaved, reducer, seedState, type Action, type DemoState } from "@/lib/admin-demo";
import { applyBrandTokens, DEFAULT_BRANDING, prepareSavedLogo } from "@/lib/branding";

export type LeaveGuard = {
  title: string;
  body: string;
  save: () => boolean | Promise<boolean>;
  discard: () => void;
  saveLabel?: string;
  discardLabel?: string;
  /** Player card edits live on the current page, so Back should close the card and stay. */
  stayOnBack?: boolean;
};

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
  noticeError: boolean;
  undoNotice: (() => void) | null;
  announce: (text: string, undoState?: DemoState) => void;
  leaveGuard: LeaveGuard | null;
  setLeaveGuard: (guard: LeaveGuard | null) => void;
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
    branding: { ...state.branding, logoDataUrl: state.branding.logoDataUrl && state.branding.logoDataUrl.startsWith("data:") ? null : state.branding.logoDataUrl },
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
  const [noticeError, setNoticeError] = useState(false);
  const [undoState, setUndoState] = useState<DemoState | null>(null);
  const [resetSeq, setResetSeq] = useState(0);
  const resetSeqRef = useRef(0);
  const quotaWarned = useRef(false);
  const [leaveGuard, setLeaveGuard] = useState<LeaveGuard | null>(null);

  // Read saved demo state once, after hydration, so the server HTML matches the first client render.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        let raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          const legacy = window.localStorage.getItem("sgs-admin-demo:v4");
          const migrated = parseSaved(legacy);
          if (migrated) {
            raw = JSON.stringify(migrated);
            window.localStorage.setItem(STORAGE_KEY, raw);
            window.localStorage.removeItem("sgs-admin-demo:v4");
          }
        }
        const saved = parseSaved(raw);
        if (saved) {
          const branding = await prepareSavedLogo(saved.branding);
          if (!cancelled) dispatch({ type: "load", state: { ...saved, branding } });
        }
      } catch {
        // Storage can be blocked (private mode). The demo still works for this page view.
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Another tab (fan program or admin) may have saved. Stay in sync without a server.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const saved = parseSaved(event.newValue);
      if (!saved) return;
      void prepareSavedLogo(saved.branding).then((branding) => dispatch({ type: "load", state: { ...saved, branding } }));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    applyBrandTokens(document.documentElement, state.branding ?? DEFAULT_BRANDING);
  }, [state.branding]);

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
          setNoticeError(true);
          setNotice("This browser is out of storage. Photos and the school logo stay for this visit only and clear when you leave.");
        }
      } catch {
        setUndoState(null);
        setNoticeError(true);
        setNotice("This browser could not save the demo. Changes stay on this page only.");
      }
    }
  }, [state, ready]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => {
      setNotice("");
      setNoticeError(false);
      setUndoState(null);
    }, 6000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const announce = useCallback((text: string, previous?: DemoState) => {
    setNoticeError(false);
    setNotice(text);
    setUndoState(previous ?? null);
  }, []);

  const undoNotice = useCallback(() => {
    if (!undoState) return;
    dispatch({ type: "load", state: undoState });
    setUndoState(null);
    setNoticeError(false);
    setNotice("Undone.");
  }, [undoState]);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      for (const key of LEGACY_STORAGE_KEYS) window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors.
    }
    dispatch({ type: "reset" });
    resetSeqRef.current += 1;
    setResetSeq(resetSeqRef.current);
    setUndoState(null);
    setNoticeError(false);
    setNotice("Demo reset. Sample data and the Sixth Gear view are back.");
  }, []);

  return (
    <AdminContext.Provider
      value={{ state, dispatch, ready, resetDemo, resetSeq, resetSeqRef, notice, noticeError, undoNotice: undoState ? undoNotice : null, announce, leaveGuard, setLeaveGuard }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function demoIsDirty(state: DemoState): boolean {
  return JSON.stringify(state) !== JSON.stringify(seedState());
}
