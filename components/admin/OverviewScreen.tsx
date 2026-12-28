"use client";

import Link from "next/link";
import { useAdmin } from "./AdminProvider";
import {
  GROUPS,
  LEVELS,
  ROLES,
  TODAY,
  businessName,
  canEditSchedule,
  claimDaysLeft,
  daysBetween,
  dealRows,
  expiringClaims,
  money,
  plural,
  waitingSponsors,
} from "@/lib/admin-demo";
import {
  allRosterPlayers,
  gameDayInfoComplete,
  needsReviewGames,
  opponentLabel,
  pendingRemovals,
  playersNeedingPhotos,
} from "@/lib/game-day";

type Item = {
  key: string;
  rank: number;
  title: string;
  sub: string;
  type: string;
  status: string;
  tone: "gold" | "burg" | "grey" | "green";
  href: string;
  action: string;
  confirmId?: string;
};

export function OverviewScreen() {
  const { state, dispatch, announce } = useAdmin();
  const roleLabel = ROLES.find((r) => r.id === state.role)?.label ?? "";
  const canConfirm = canEditSchedule(state.role);

  const waiting = waitingSponsors(state);
  const expiring = expiringClaims(state);
  const review = needsReviewGames(state.schedule);
  const players = allRosterPlayers(state.rosters);
  const missing = playersNeedingPhotos(state.rosters);
  const removals = pendingRemovals(state.rosters);
  const soldOut = state.concessions.menu.filter((m) => m.soldOut).length;
  const deals = dealRows(state);
  const totalValue = deals.reduce((n, d) => n + d.amount, 0);
  const groupTotal = deals.reduce((n, d) => n + d.groupShare, 0);
  const paidTotal = deals.filter((d) => d.status === "paid").reduce((n, d) => n + d.groupShare, 0);
  const rosterLive = state.rosters.publishStatus === "published";

  const firstGame = review[0];
  const firstRemoval = removals[0];

  const all: Item[] = [
    ...(firstGame
      ? [
          {
            key: "g-" + firstGame.id,
            rank: 5,
            title: `${firstGame.week} ${opponentLabel(firstGame)}`,
            sub: "Imported from public schedule",
            type: "Game Day",
            status: "Needs review",
            tone: "gold" as const,
            href: "/demo/admin/schedule",
            action: canConfirm ? "Confirm" : "Review",
            confirmId: canConfirm ? firstGame.id : undefined,
          },
        ]
      : []),
    ...(firstRemoval
      ? [
          {
            key: "r-" + firstRemoval.id,
            rank: 8,
            title: `Removal request #${firstRemoval.id} · ${firstRemoval.playerLabel}`,
            sub: firstRemoval.detail,
            type: "Rosters",
            status: firstRemoval.status === "waiting" ? "Waiting" : "Pending",
            tone: "gold" as const,
            href: "/demo/admin/rosters?tab=removals",
            action: "Review",
          },
        ]
      : []),
    ...waiting.map((s): Item => {
      const tier = state.sponsors[s.id];
      const days = daysBetween(s.received, TODAY);
      return {
        key: "s-" + s.id,
        rank: s.rank,
        title: s.name,
        sub: s.prospectId ? `Prospect onboard · ${s.category ?? "Sponsor"}` : `Interest form · ${LEVELS[tier.level].long}`,
        type: "Sponsors",
        status: plural(days, "day"),
        tone: days >= 2 ? "gold" : "grey",
        href: "/demo/admin/sponsors",
        action: "Review",
      };
    }),
    ...expiring.map((c): Item => {
      const left = claimDaysLeft(c);
      return {
        key: "c-" + c.id,
        rank: left <= 2 ? 20 : 60 + left,
        title: businessName(c.id, state),
        sub: `Claimed by ${GROUPS[c.group].short}`,
        type: "Claims",
        status: `Expires in ${plural(left, "day")}`,
        tone: left <= 2 ? "burg" : "gold",
        href: "/demo/admin/sponsors?tab=claims",
        action: "Open",
      };
    }),
  ];
  const items = all.sort((a, b) => a.rank - b.rank).slice(0, 6);
  const recent = state.activity.slice(0, 4);

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Overview</p>
          <h1>Today’s to-dos</h1>
          <p className="a-sub">
            Friday, Sep 18, 2026 · Game Day vs. Lincoln Valley (7:00 PM) · Viewing as {roleLabel}.
          </p>
        </div>
        <Link className="a-btn pri" href="/demo">
          Preview fan program ↗
        </Link>
      </div>

      <div className="a-todos">
        <div className="a-todo">
          <div className="k">Sponsors waiting</div>
          <div className="v">{waiting.length}</div>
          <div className="d">Interest form inquiries</div>
          <Link className="go" href="/demo/admin/sponsors">
            Open sponsor queue →
          </Link>
        </div>
        <div className="a-todo warn">
          <div className="k">Claims expiring soon</div>
          <div className="v">{expiring.length}</div>
          <div className="d">Ending within 7 days</div>
          <Link className="go" href="/demo/admin/sponsors?tab=claims">
            Open selling groups →
          </Link>
        </div>
        <div className="a-todo">
          <div className="k">Schedule needs review</div>
          <div className="v">{review.length}</div>
          <div className="d">Imported public games awaiting staff confirmation</div>
          <Link className="go" href="/demo/admin/schedule">
            Review schedule →
          </Link>
        </div>
        <div className="a-todo">
          <div className="k">Game Day roster</div>
          <div className="v roster-chip">
            <span className={`a-chip ${rosterLive ? "ok" : "wait"}`}>{rosterLive ? "Published" : "Draft changes"}</span>
          </div>
          <div className="d">
            {players.length} players · {missing.length} need photos · {removals.length} removal requests
          </div>
          <Link className="go" href="/demo/admin/rosters">
            Open roster builder →
          </Link>
        </div>
      </div>

      <section className="a-card a-panel a-ready" aria-labelledby="ready-title">
        <div className="a-ph">
          <h2 id="ready-title">Tonight’s readiness</h2>
          <Link className="a-text-link" href="/demo">
            Preview fan program ↗
          </Link>
        </div>
        <ul className="a-ready-rows">
          <li>
            <span>Schedule</span>
            <span className={`a-chip ${review.length ? "wait" : "ok"}`}>{review.length ? `${review.length} to confirm` : "Confirmed"}</span>
          </li>
          <li>
            <span>
              Roster · {missing.length} photos needed
            </span>
            <span className={`a-chip ${rosterLive ? "ok" : "wait"}`}>{rosterLive ? "Published" : "Draft changes"}</span>
          </li>
          <li>
            <span>
              Concessions · {state.concessions.stands.length} stands
            </span>
            <span className={`a-chip ${soldOut ? "wait" : "ok"}`}>{soldOut ? `${soldOut} sold out` : "Ready"}</span>
          </li>
          <li>
            <span>Game Day Info</span>
            <span className={`a-chip ${gameDayInfoComplete(state.gameDayInfo) ? "ok" : "wait"}`}>
              {gameDayInfoComplete(state.gameDayInfo) ? "Complete" : "Needs details"}
            </span>
          </li>
        </ul>
      </section>

      <div className="a-cols">
        <section className="a-card a-panel a-todo-panel" aria-labelledby="needs-title">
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
                  <th>Area</th>
                  <th>Status</th>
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
                    <td data-label="Area">{it.type}</td>
                    <td data-label="Status">
                      <span className={`a-pill ${it.tone}`}>{it.status}</span>
                    </td>
                    <td className="a-end">
                      {it.confirmId ? (
                        <button
                          type="button"
                          className="a-btn sm pri"
                          onClick={() => {
                            dispatch({ type: "scheduleConfirm", id: it.confirmId! });
                            announce(`${it.title} confirmed.`);
                          }}
                        >
                          Confirm
                        </button>
                      ) : (
                        <Link className="a-btn sm pri" href={it.href}>
                          {it.action}
                        </Link>
                      )}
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
            <ul className="a-list">
              <li>
                <span>Landed deals this season</span>
                <span className="a-b">{money(totalValue)}</span>
              </li>
              <li>
                <span>Group share</span>
                <span className="a-b">{money(groupTotal)}</span>
              </li>
              <li>
                <span>Sixth Gear share</span>
                <span className="a-b">{money(totalValue - groupTotal)}</span>
              </li>
              <li>
                <span>Group share paid so far</span>
                <span className="a-b">{money(paidTotal)}</span>
              </li>
            </ul>
            <Link className="go" href="/demo/admin/payouts">
              Open payouts →
            </Link>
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
