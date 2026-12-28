"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { demoIsDirty, useAdmin } from "./AdminProvider";
import { ConfirmDialog } from "./AdminDialogs";
import { ROLES, TODAY, expiringClaims, longDate, waitingSponsors } from "@/lib/admin-demo";
import { adminHeaderName } from "@/lib/branding";
import { needsReviewGames, pendingRemovals, rosterBadgeCount } from "@/lib/game-day";
import { SchoolLogo } from "@/components/demo/SchoolLogo";

type NavItem = { href: string; label: string; badge?: number; match?: "exact" | "claims" | "sponsors" };

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="adm" />}>
      <AdminShellInner>{children}</AdminShellInner>
    </Suspense>
  );
}

function AdminShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const search = useSearchParams();
  const router = useRouter();
  const [hashClaims, setHashClaims] = useState(false);
  const claimsTab = pathname === "/demo/admin/sponsors" && (search.get("tab") === "claims" || hashClaims);
  const { state, dispatch, resetDemo, notice, noticeError, undoNotice, leaveGuard } = useAdmin();
  const navRef = useRef<HTMLElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingLeave, setPendingLeave] = useState<string | null>(null);
  const leaveGuardRef = useRef(leaveGuard);
  leaveGuardRef.current = leaveGuard;
  const guardActive = Boolean(leaveGuard);
  const guardPushedRef = useRef(false);
  const ignorePopRef = useRef(false);
  const leavingBackRef = useRef(false);
  const allowUnloadRef = useRef(false);
  const pendingLeaveRef = useRef(pendingLeave);
  pendingLeaveRef.current = pendingLeave;

  useEffect(() => {
    const syncHash = () => {
      const claimsHash = pathname === "/demo/admin/sponsors" && window.location.hash === "#claims";
      setHashClaims(claimsHash);
      if (claimsHash) router.replace("/demo/admin/sponsors?tab=claims");
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname, router]);

  const waiting = waitingSponsors(state).length;
  const expiring = expiringClaims(state).length;
  const reviewGames = needsReviewGames(state.schedule).length;
  const rosterBadge = rosterBadgeCount(state.rosters);
  const todoCount = [waiting, expiring, reviewGames, pendingRemovals(state.rosters).length].filter((n) => n > 0).length;

  const groups: { label: string; items: NavItem[] }[] = [
    { label: "Home", items: [{ href: "/demo/admin", label: "Overview", badge: todoCount, match: "exact" }] },
    {
      label: "Game Day",
      items: [
        { href: "/demo/admin/schedule", label: "Schedule", badge: reviewGames },
        { href: "/demo/admin/rosters", label: "Rosters", badge: rosterBadge },
        { href: "/demo/admin/concessions", label: "Concessions" },
        { href: "/demo/admin/game-day-info", label: "Game Day Info" },
      ],
    },
    {
      label: "Sponsors & Revenue",
      items: [
        { href: "/demo/admin/sponsors", label: "Sponsor queue", badge: waiting, match: "sponsors" },
        { href: "/demo/admin/prospects", label: "Prospects" },
        { href: "/demo/admin/sponsors?tab=claims", label: "Selling groups & claims", badge: expiring, match: "claims" },
        { href: "/demo/admin/payouts", label: "Payouts" },
      ],
    },
    {
      label: "Settings",
      items: [
        { href: "/demo/admin/settings/branding", label: "School branding" },
        { href: "/demo/admin/settings/tiers", label: "Sponsor tiers" },
      ],
    },
  ];

  useEffect(() => {
    const navEl = navRef.current;
    const sideEl = sideRef.current;
    if (!navEl || !sideEl) return;

    const phone = window.matchMedia("(max-width: 820px)");

    const syncFade = () => {
      sideEl.classList.toggle("is-scrolled", phone.matches && navEl.scrollLeft > 4);
    };

    const centerActive = () => {
      if (!phone.matches) {
        sideEl.classList.remove("is-scrolled");
        return;
      }
      const el = navEl.querySelector<HTMLElement>("a.on");
      if (el) {
        const navRect = navEl.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const elLeft = elRect.left - navRect.left + navEl.scrollLeft;
        const max = Math.max(0, navEl.scrollWidth - navEl.clientWidth);
        const left = elLeft - (navEl.clientWidth - el.offsetWidth) / 2;
        navEl.scrollLeft = Math.min(max, Math.max(0, left));
      }
      syncFade();
    };

    centerActive();
    const frame = window.requestAnimationFrame(centerActive);
    window.addEventListener("resize", centerActive);
    navEl.addEventListener("scroll", syncFade, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", centerActive);
      navEl.removeEventListener("scroll", syncFade);
    };
  }, [pathname, claimsTab]);

  function isOn(item: NavItem) {
    if (item.match === "claims") return claimsTab;
    if (item.match === "sponsors") return pathname === "/demo/admin/sponsors" && !claimsTab;
    if (item.match === "exact" || item.href === "/demo/admin") return pathname === "/demo/admin";
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }

  function requestReset() {
    if (demoIsDirty(state)) setConfirmReset(true);
    else resetDemo();
  }

  useEffect(() => {
    const onPopState = () => {
      if (ignorePopRef.current) {
        ignorePopRef.current = false;
        return;
      }
      if (!leaveGuardRef.current) return;
      window.history.pushState({ sgsLeaveGuard: true }, "", window.location.href);
      guardPushedRef.current = true;
      setPendingLeave("__back__");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useLayoutEffect(() => {
    if (!guardActive) {
      if (leavingBackRef.current) {
        leavingBackRef.current = false;
        guardPushedRef.current = false;
        return;
      }
      if (guardPushedRef.current && window.history.state?.sgsLeaveGuard && !pendingLeaveRef.current) {
        ignorePopRef.current = true;
        guardPushedRef.current = false;
        window.history.back();
      } else if (!window.history.state?.sgsLeaveGuard) {
        guardPushedRef.current = false;
      }
      return;
    }
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (allowUnloadRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    if (!guardPushedRef.current) {
      window.history.pushState({ sgsLeaveGuard: true }, "", window.location.href);
      guardPushedRef.current = true;
    }
    const onClick = (event: MouseEvent) => {
      if (!leaveGuardRef.current) return;
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as HTMLElement | null)?.closest("a[href]");
      if (!link) return;
      if (link.getAttribute("target") === "_blank" || link.hasAttribute("download")) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:")) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash === window.location.hash) return;
      event.preventDefault();
      event.stopPropagation();
      setPendingLeave(`${url.pathname}${url.search}${url.hash}`);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [guardActive]);


  async function finishLeave(saveFirst: boolean) {
    const guard = leaveGuardRef.current;
    const target = pendingLeave;
    if (!guard || !target) {
      setPendingLeave(null);
      return;
    }
    if (saveFirst) {
      const ok = await guard.save();
      if (!ok) {
        setPendingLeave(null);
        window.setTimeout(() => {
          const invalid = document.querySelector<HTMLElement>(".a-field.bad input, .a-field.bad textarea, .a-field.bad select, [aria-invalid='true']");
          (invalid ?? document.getElementById("content"))?.focus();
        }, 30);
        return;
      }
    } else {
      guard.discard();
    }
    setPendingLeave(null);
    window.setTimeout(() => {
      document.getElementById("content")?.focus();
    }, 30);
    allowUnloadRef.current = true;
    window.setTimeout(() => {
      allowUnloadRef.current = false;
    }, 0);
    if (target === "__back__") {
      leavingBackRef.current = true;
      guardPushedRef.current = false;
      window.history.go(guard.stayOnBack ? -1 : -2);
      return;
    }
    if (guardPushedRef.current && window.history.state?.sgsLeaveGuard) {
      ignorePopRef.current = true;
      guardPushedRef.current = false;
      window.history.back();
      window.setTimeout(() => router.push(target), 0);
      return;
    }
    router.push(target);
  }

  return (
    <div className="adm">
      <p className="a-banner">Sample admin · demo only · all names and dollar amounts are fictional</p>
      <header className="a-top">
        <Link className="a-brand" href="/demo" aria-label="Back to the sample game program">
          <Logo />
          <span className="a-wordmark">
            <span>Sixth Gear</span>
            <span>Sports</span>
          </span>
        </Link>
        <span className="a-admin-tag">Admin</span>
        <span className="a-school">
          <SchoolLogo branding={state.branding} className="a-school-logo" />
          {adminHeaderName(state.branding)} · Football · Fall 2026 <span className="a-sample a-sample-on-dark">sample school</span>
        </span>
        <div className="a-role">
          <span className="a-role-label" id="role-label">
            Viewing as
          </span>
          <div className="a-seg" role="group" aria-labelledby="role-label">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={state.role === r.id}
                className={state.role === r.id ? "on" : ""}
                onClick={() => dispatch({ type: "role", role: r.id })}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <Link className="a-preview-fan" href="/demo">
          Preview fan program ↗
        </Link>
        <button type="button" className="a-reset" onClick={requestReset}>
          Reset demo
        </button>
      </header>
      <div className="a-shell">
        <aside className="a-side" ref={sideRef}>
          <nav aria-label="Admin sections" ref={navRef}>
            {groups.map((group) => (
              <div key={group.label} className="a-nav-group">
                <p className="a-nav-h">{group.label}</p>
                {group.items.map((item) => {
                  const on = isOn(item);
                  return (
                    <Link key={item.href} href={item.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
                      {item.label}
                      {item.badge ? <span className="n">{item.badge}</span> : null}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className="a-ctx">
            <strong>{adminHeaderName(state.branding)}</strong>
            Football · Fall 2026 season
            <br />
            Fictional school for the demo
          </div>
        </aside>
        <main className="a-main" id="content" tabIndex={-1}>
          <p className={noticeError ? "a-notice is-error" : "a-notice"} role="status" aria-live="polite">
            {notice}
            {undoNotice ? (
              <button type="button" className="a-btn sm" onClick={undoNotice}>
                Undo
              </button>
            ) : null}
          </p>
          {children}
          <div className="a-foot">
            <span>Sample admin, demo only. Actions are kept in this browser and can be undone with “Reset demo”.</span>
            <span>Demo date: {longDate(TODAY)}</span>
          </div>
        </main>
      </div>
      {confirmReset ? (
        <ConfirmDialog
          title="Reset the demo?"
          body="This clears schedule, roster, photo, branding, concession, and sponsor edits stored in this browser."
          confirmLabel="Reset demo"
          danger
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            setConfirmReset(false);
            resetDemo();
          }}
        />
      ) : null}
      {pendingLeave && leaveGuard ? (
        <ConfirmDialog
          title={leaveGuard.title}
          body={leaveGuard.body}
          cancelLabel="Keep editing"
          confirmLabel={leaveGuard.discardLabel ?? "Discard changes"}
          saveLabel={leaveGuard.saveLabel ?? "Save"}
          danger
          onCancel={() => setPendingLeave(null)}
          onConfirm={() => void finishLeave(false)}
          onSave={() => void finishLeave(true)}
        />
      ) : null}
    </div>
  );
}
