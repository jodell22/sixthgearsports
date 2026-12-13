"use client";

import Link from "next/link";
import { useAdmin } from "./AdminProvider";
import {
  GROUPS,
  GROUP_SHARE,
  LEVELS,
  ROLES,
  SPONSOR_INFO,
  TODAY,
  businessName,
  claimDaysLeft,
  daysBetween,
  dealRows,
  expiringClaims,
  money,
  plural,
  waitingSponsors,
} from "@/lib/admin-demo";

type Item = {
  key: string;
  rank: number;
  title: string;
  sub: string;
  type: string;
  waitingOn: string;
  age: string;
  tone: "gold" | "burg" | "grey";
  href: string;
  primary: boolean;
  action: string;
};

export function OverviewScreen() {
  const { state } = useAdmin();
  const roleLabel = ROLES.find((r) => r.id === state.role)?.label ?? "";

  const waiting = waitingSponsors(state);
  const expiring = expiringClaims(state);
  const deals = dealRows(state);
  const totalValue = deals.reduce((n, d) => n + d.amount, 0);
  const groupTotal = deals.reduce((n, d) => n + d.groupShare, 0);
  const paidTotal = deals.filter((d) => d.status === "paid").reduce((n, d) => n + d.groupShare, 0);

  const all: Item[] = [
    ...waiting.map((s): Item => {
      const info = SPONSOR_INFO.find((x) => x.id === s.id)!;
      const tier = state.sponsors[s.id];
      const days = daysBetween(info.received, TODAY);
      return {
        key: "s-" + s.id,
        rank: info.rank,
        title: s.name,
        sub: `Interest form · ${LEVELS[tier.level].long}`,
        type: "Sponsor",
        waitingOn: info.waitingOn,
        age: plural(days, "day"),
        tone: days >= 2 ? "gold" : "grey",
        href: "/demo/admin/sponsors",
        primary: true,
        action: "Review",
      };
    }),
    ...expiring.map((c): Item => {
      const left = claimDaysLeft(c);
      return {
        key: "c-" + c.id,
        rank: left <= 2 ? 20 : 60 + left,
        title: businessName(c.id),
        sub: `Claimed by ${GROUPS[c.group].short}`,
        type: "Claim",
        waitingOn: GROUPS[c.group].short,
        age: `Expires in ${plural(left, "day")}`,
        tone: left <= 2 ? "burg" : "gold",
        href: "/demo/admin/sponsors#claims",
        primary: false,
        action: "Open",
      };
    }),
    {
      key: "removal",
      rank: 30,
      title: "Removal request #R-014",
      sub: "Parent request · JV roster",
      type: "Removal",
      waitingOn: "School",
      age: "3 days",
      tone: "gold",
      href: "/demo/admin/removals",
      primary: false,
      action: "Review",
    },
    {
      key: "roster",
      rank: 40,
      title: "JV football roster",
      sub: "4 entries from public schedule",
      type: "Roster",
      waitingOn: "School",
      age: "Since Sep 14",
      tone: "grey",
      href: "/demo/admin/rosters",
      primary: false,
      action: "Review",
    },
  ];
  const items = all.sort((a, b) => a.rank - b.rank).slice(0, 5);

  const recent = state.activity.slice(0, 3);

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Overview</p>
          <h1>Today’s to-dos</h1>
          <p className="a-sub">Everything waiting on someone at Riverside High, in one place. Viewing as {roleLabel}.</p>
        </div>
        <span className="a-sample">Sample data</span>
      </div>

      <div className="a-todos">
        <div className="a-todo">
          <div className="k">Rosters to review</div>
          <div className="v">6</div>
          <div className="d">Pre-filled entries waiting for the school</div>
          <Link className="go" href="/demo/admin/rosters">
            Open rosters review →
          </Link>
        </div>
        <div className="a-todo">
          <div className="k">Removal requests</div>
          <div className="v">2</div>
          <div className="d">From parents, oldest 3 days ago</div>
          <Link className="go" href="/demo/admin/removals">
            Open removal requests →
          </Link>
        </div>
        <div className="a-todo">
          <div className="k">Sponsors waiting</div>
          <div className="v">{waiting.length}</div>
          <div className="d">“Become a sponsor” interest, not yet decided</div>
          <Link className="go" href="/demo/admin/sponsors">
            Open sponsor queue →
          </Link>
        </div>
        <div className="a-todo warn">
          <div className="k">Claims expiring soon</div>
          <div className="v">{expiring.length}</div>
          <div className="d">Business claims ending within 7 days</div>
          <Link className="go" href="/demo/admin/sponsors#claims">
            Open selling groups →
          </Link>
        </div>
      </div>

      <div className="a-cols">
        <section className="a-card a-panel" aria-labelledby="needs-title">
          <div className="a-ph">
            <h2 id="needs-title">Needs a decision</h2>
            <span className="a-m">Sorted by urgency</span>
          </div>
          {items.length === 0 ? (
            <p className="a-m">Nothing is waiting. Use “Reset demo” to bring the sample items back.</p>
          ) : (
            <table className="a-table a-stack">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Waiting on</th>
                  <th>Age / due</th>
                  <th>
                    <span className="a-vh">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.key}>
                    <td data-label="Item">
                      <span className="a-b">{it.title}</span>
                      <div className="a-m">{it.sub}</div>
                    </td>
                    <td data-label="Type">{it.type}</td>
                    <td data-label="Waiting on">{it.waitingOn}</td>
                    <td data-label="Age / due">
                      <span className={`a-pill ${it.tone}`}>{it.age}</span>
                    </td>
                    <td className="a-end">
                      <Link className={`a-btn sm${it.primary ? " pri" : ""}`} href={it.href}>
                        {it.action}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <div className="a-col-stack">
          <section className="a-card a-panel" aria-labelledby="season-title">
            <div className="a-ph">
              <h2 id="season-title">Season payouts</h2>
              <span className="a-sample">Sample $</span>
            </div>
            <div className="a-split" aria-hidden="true">
              <div className="g">{GROUP_SHARE * 100}% landing group</div>
              <div className="s">{100 - GROUP_SHARE * 100}%</div>
            </div>
            <p className="a-m a-mb">The full 70% of a sponsorship goes to the group that landed the sponsor.</p>
            <ul className="a-list">
              <li>
                <span>Landed deals this season</span>
                <span className="a-b">{money(totalValue)}</span>
              </li>
              <li>
                <span>Group share (70%)</span>
                <span className="a-b">{money(groupTotal)}</span>
              </li>
              <li>
                <span>Sixth Gear share (30%)</span>
                <span className="a-b">{money(totalValue - groupTotal)}</span>
              </li>
              <li>
                <span>Group share paid so far</span>
                <span className="a-b">{money(paidTotal)}</span>
              </li>
            </ul>
          </section>
          <section className="a-card a-panel" aria-labelledby="recent-title">
            <h2 id="recent-title">Recent activity</h2>
            <ul className="a-list a-tight">
              {recent.map((a, i) => (
                <li key={a.text + i}>
                  <span>{a.text}</span>
                  <span className="a-m">{a.when}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
