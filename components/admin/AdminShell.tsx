"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { useAdmin } from "./AdminProvider";
import { ROLES, TODAY, expiringClaims, longDate, waitingSponsors } from "@/lib/admin-demo";

type NavItem = { href: string; label: string; badge?: number };

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const { state, dispatch, resetDemo, notice } = useAdmin();

  const waiting = waitingSponsors(state).length;
  const expiring = expiringClaims(state).length;
  const todoCount = [6, 2, waiting, expiring].filter((n) => n > 0).length;

  const nav: NavItem[] = [
    { href: "/demo/admin", label: "Overview", badge: todoCount },
    { href: "/demo/admin/rosters", label: "Rosters & schedules", badge: 6 },
    { href: "/demo/admin/removals", label: "Removal requests", badge: 2 },
    { href: "/demo/admin/sponsors", label: "Sponsor queue", badge: waiting },
    { href: "/demo/admin/prospects", label: "Prospects" },
    { href: "/demo/admin/tiers", label: "Sponsor tiers" },
    { href: "/demo/admin/sponsors#claims", label: "Selling groups & claims", badge: expiring },
    { href: "/demo/admin/payouts", label: "Payouts" },
  ];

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
          Riverside High Hawks · Football · Fall 2026 <span className="a-sample a-sample-on-dark">sample school</span>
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
        <button type="button" className="a-reset" onClick={resetDemo}>
          Reset demo
        </button>
      </header>
      <div className="a-shell">
        <aside className="a-side">
          <p className="a-nav-h">Admin</p>
          <nav aria-label="Admin sections">
            {nav.map((item) => {
              const path = item.href.split("#")[0];
              const on = !item.href.includes("#") && (pathname === path || (path !== "/demo/admin" && pathname.startsWith(path + "/")));
              return (
                <Link key={item.href} href={item.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
                  {item.label}
                  {item.badge ? <span className="n">{item.badge}</span> : null}
                </Link>
              );
            })}
          </nav>
          <div className="a-ctx">
            <strong>Riverside High Hawks</strong>
            Football · Fall 2026 season
            <br />
            Fictional school for the demo
          </div>
        </aside>
        <main className="a-main" id="content" tabIndex={-1}>
          <p className="a-notice" role="status" aria-live="polite">
            {notice}
          </p>
          {children}
          <div className="a-foot">
            <span>Sample admin, demo only. Actions are kept in this browser and can be undone with “Reset demo”.</span>
            <span>Demo date: {longDate(TODAY)}</span>
          </div>
        </main>
      </div>
    </div>
  );
}
