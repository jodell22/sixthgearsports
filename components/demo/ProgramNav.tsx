"use client";

import { useEffect, useRef, useState } from "react";

const LINKS = [
  { href: "#tonight", id: "tonight", label: "Tonight" },
  { href: "#roster", id: "roster", label: "Roster" },
  { href: "#schedule", id: "schedule", label: "Schedule" },
  { href: "#info", id: "info", label: "Info" },
  { href: "#sponsors", id: "sponsors", label: "Sponsors" },
];

const TAB_IDS = new Set(LINKS.map((link) => link.id));

function spyActive(): string | null {
  if (window.scrollY <= 2) return "tonight";
  const doc = document.documentElement;
  if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) return "sponsors";
  const line = window.innerHeight * 0.35;
  let current: string | null = null;
  for (const link of LINKS) {
    const el = document.getElementById(link.id);
    if (!el) continue;
    if (el.getBoundingClientRect().top <= line) current = link.id;
  }
  return current;
}

export function ProgramNav({ variant = "phone" }: { variant?: "desktop" | "phone" }) {
  const [active, setActive] = useState("tonight");
  const lockRef = useRef<string | null>(null);
  const debounceRef = useRef<number | null>(null);
  const hardRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const armLockRef = useRef<() => void>(() => {});

  useEffect(() => {
    const clearTimers = () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      if (hardRef.current !== null) {
        window.clearTimeout(hardRef.current);
        hardRef.current = null;
      }
    };

    const applySpy = () => {
      if (lockRef.current) return;
      const next = spyActive();
      if (next) setActive(next);
    };

    const releaseLock = () => {
      if (!lockRef.current) return;
      lockRef.current = null;
      clearTimers();
      const next = spyActive();
      if (next) setActive(next);
    };

    const armLock = () => {
      if (hardRef.current !== null) window.clearTimeout(hardRef.current);
      hardRef.current = window.setTimeout(releaseLock, 1200);
    };
    armLockRef.current = armLock;

    const onScroll = () => {
      if (lockRef.current) {
        if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
        debounceRef.current = window.setTimeout(releaseLock, 150);
        return;
      }
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        applySpy();
      });
    };

    const onScrollEnd = () => {
      if (lockRef.current) releaseLock();
      else applySpy();
    };

    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!TAB_IDS.has(hash)) return false;
      setActive(hash);
      lockRef.current = hash;
      armLock();
      return true;
    };

    if (!applyHash()) applySpy();

    const onHashChange = () => {
      applyHash();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("resize", applySpy);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("resize", applySpy);
      window.removeEventListener("hashchange", onHashChange);
      clearTimers();
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function selectTab(id: string) {
    setActive(id);
    lockRef.current = id;
    armLockRef.current();
  }

  return (
    <nav className={variant === "desktop" ? "program-nav" : "program-tabbar"} aria-label="Program">
      {LINKS.map((link) => (
        <a
          key={link.id}
          href={link.href}
          aria-current={active === link.id ? "true" : undefined}
          onClick={() => selectTab(link.id)}
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}
