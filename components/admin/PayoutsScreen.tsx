"use client";

import { useState } from "react";
import { useAdmin } from "./AdminProvider";
import {
  GROUPS,
  GROUP_SHARE,
  LEVELS,
  ROLES,
  TIERS,
  dealRows,
  money,
  plural,
  roleGroup,
  shortDate,
  type GroupId,
  type PayoutStatus,
} from "@/lib/admin-demo";

const STATUS_LABEL: Record<PayoutStatus, string> = { pending: "Pending", scheduled: "Scheduled", paid: "Paid" };
const STATUS_TONE: Record<PayoutStatus, string> = { pending: "grey", scheduled: "gold", paid: "green" };

export function PayoutsScreen() {
  const { state, dispatch } = useAdmin();
  const [tab, setTab] = useState<"all" | PayoutStatus>("all");
  const [groupPick, setGroupPick] = useState<"all" | GroupId>("all");
  const own = roleGroup(state.role);
  const group: "all" | GroupId = own ?? groupPick;
  const canManage = state.role === "sixthgear";
  const roleLabel = ROLES.find((r) => r.id === state.role)?.label ?? "";

  const inGroup = dealRows(state).filter((d) => group === "all" || d.group === group);
  const rows = inGroup.filter((d) => tab === "all" || d.status === tab);

  const sum = (list: typeof rows, f: (d: (typeof rows)[number]) => number) => list.reduce((n, d) => n + f(d), 0);
  const total = sum(inGroup, (d) => d.amount);
  const groupShare = sum(inGroup, (d) => d.groupShare);
  const sgShare = sum(inGroup, (d) => d.sixthGearShare);
  const paid = sum(inGroup.filter((d) => d.status === "paid"), (d) => d.groupShare);
  const scheduled = sum(inGroup.filter((d) => d.status === "scheduled"), (d) => d.groupShare);
  const pending = sum(inGroup.filter((d) => d.status === "pending"), (d) => d.groupShare);

  const allDeals = dealRows(state);
  const byGroup = (Object.keys(GROUPS) as GroupId[]).map((g) => {
    const list = allDeals.filter((d) => d.group === g);
    return { g, deals: list.length, share: sum(list, (d) => d.groupShare) };
  });
  const visibleGroups = byGroup.filter((r) => group === "all" || r.g === group);

  const pct = GROUP_SHARE * 100;

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Payouts</p>
          <h1>Payouts</h1>
          <p className="a-sub">
            Landed deals by group and season, with the 70% group share and the 30% Sixth Gear share. Viewing as {roleLabel}.
          </p>
        </div>
        <div className="a-filters">
          <select className="a-sel" aria-label="Season" defaultValue="fall-2026">
            <option value="fall-2026">Season: Fall 2026</option>
          </select>
          <select
            className="a-sel"
            aria-label="Group"
            value={group}
            disabled={own !== null}
            onChange={(e) => setGroupPick(e.target.value as "all" | GroupId)}
          >
            <option value="all">Group: All</option>
            <option value="boosters">Group: Boosters</option>
            <option value="cheer">Group: Cheer</option>
          </select>
          <span className="a-sample">Sample $</span>
        </div>
      </div>

      <div className="a-kpis">
        <div className="a-kpi">
          <div className="k">Landed deals · {inGroup.length}</div>
          <div className="v">{money(total)}</div>
          <div className="d">Total sponsorship value, sample</div>
        </div>
        <div className="a-kpi dark">
          <div className="k">Group share · {pct}%</div>
          <div className="v">{money(groupShare)}</div>
          <div className="d">Goes to the group that landed each deal</div>
        </div>
        <div className="a-kpi">
          <div className="k">Sixth Gear share · {100 - pct}%</div>
          <div className="v">{money(sgShare)}</div>
          <div className="d">Sample</div>
        </div>
        <div className="a-kpi">
          <div className="k">Group share paid</div>
          <div className="v">{money(paid)}</div>
          <div className="d">
            {money(scheduled)} scheduled · {money(pending)} pending
          </div>
        </div>
      </div>

      <div className="a-note a-pnote">
        <div>
          <b>The full 70% of a sponsorship goes to the group that landed the sponsor.</b> Sixth Gear Sports keeps 30%. Existing
          sponsor deals a school already has are never split.
        </div>
        <div className="a-split" aria-hidden="true">
          <div className="g">{pct}% landing group</div>
          <div className="s">{100 - pct}%</div>
        </div>
      </div>

      <div className="a-pay-grid">
        <section className="a-card a-panel" aria-labelledby="deals-title">
          <div className="a-ph a-ph-wrap">
            <h2 id="deals-title">Landed deals · Fall 2026</h2>
            <div className="a-tabs a-tabs-flush" role="tablist" aria-label="Payout status">
              {(["all", "pending", "scheduled", "paid"] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
                  {t === "all" ? "All" : STATUS_LABEL[t]}
                </button>
              ))}
            </div>
          </div>
          {rows.length === 0 ? (
            <p className="a-m">No deals match this filter.</p>
          ) : (
            <table className="a-table a-stack a-deals">
              <thead>
                <tr>
                  <th>Sponsor</th>
                  <th>Landed by</th>
                  <th>Landed</th>
                  <th className="num">
                    Deal <span className="a-sample a-mini">sample</span>
                  </th>
                  <th className="num">Group 70%</th>
                  <th className="num">Sixth Gear 30%</th>
                  <th>Status</th>
                  <th>
                    Payout date <span className="a-sample a-mini">placeholder</span>
                  </th>
                  {canManage && (
                    <th>
                      <span className="a-vh">Action</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id}>
                    <td data-label="Sponsor">
                      <span className="a-b">{d.name}</span>
                      <div className="a-m">
                        {TIERS[d.tier].label} · {LEVELS[d.level].long}
                      </div>
                    </td>
                    <td data-label="Landed by">{GROUPS[d.group].short}</td>
                    <td data-label="Landed">{shortDate(d.landed)}</td>
                    <td data-label="Deal (sample)" className="num">
                      {money(d.amount)}
                    </td>
                    <td data-label="Group share 70%" className="num a-b">
                      {money(d.groupShare)}
                    </td>
                    <td data-label="Sixth Gear 30%" className="num">
                      {money(d.sixthGearShare)}
                    </td>
                    <td data-label="Status">
                      <span className={`a-pill ${STATUS_TONE[d.status]}`}>{STATUS_LABEL[d.status]}</span>
                    </td>
                    <td data-label="Payout date">{d.payoutDate ? shortDate(d.payoutDate) : "—"}</td>
                    {canManage && (
                      <td className="a-end">
                        {d.status === "paid" ? null : (
                          <button type="button" className="a-btn sm" onClick={() => dispatch({ type: "advancePayout", id: d.id })}>
                            {d.status === "pending" ? "Schedule" : "Mark paid"}
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                <tr className="a-total">
                  <td className="a-b" data-label="Total">
                    Total · {plural(rows.length, "deal")}
                  </td>
                  <td className="a-hide-m" />
                  <td className="a-hide-m" />
                  <td className="num a-b" data-label="Deal (sample)">
                    {money(sum(rows, (d) => d.amount))}
                  </td>
                  <td className="num a-b" data-label="Group share 70%">
                    {money(sum(rows, (d) => d.groupShare))}
                  </td>
                  <td className="num a-b" data-label="Sixth Gear 30%">
                    {money(sum(rows, (d) => d.sixthGearShare))}
                  </td>
                  <td className="a-hide-m" />
                  <td className="a-hide-m" />
                  {canManage && <td className="a-hide-m" />}
                </tr>
              </tbody>
            </table>
          )}
          {!canManage && (
            <p className="a-m a-mt">Viewing as {roleLabel}: only Sixth Gear schedules and marks payouts. Switch to Sixth Gear to try it.</p>
          )}
        </section>

        <div className="a-col-stack">
          <section className="a-card a-panel" aria-labelledby="bygroup-title">
            <div className="a-ph">
              <h2 id="bygroup-title">By group</h2>
              <span className="a-sample">Sample $</span>
            </div>
            <table className="a-table">
              <thead>
                <tr>
                  <th>Group</th>
                  <th className="num">Deals</th>
                  <th className="num">70% share</th>
                </tr>
              </thead>
              <tbody>
                {visibleGroups.map((r) => (
                  <tr key={r.g}>
                    <td className="a-b">{GROUPS[r.g].long}</td>
                    <td className="num">{r.deals}</td>
                    <td className="num a-b">{money(r.share)}</td>
                  </tr>
                ))}
                <tr className="a-total">
                  <td className="a-b">Total</td>
                  <td className="num a-b">{visibleGroups.reduce((n, r) => n + r.deals, 0)}</td>
                  <td className="num a-b">{money(visibleGroups.reduce((n, r) => n + r.share, 0))}</td>
                </tr>
              </tbody>
            </table>
            <p className="a-m a-mt">Each group is credited only for the deals it landed.</p>
          </section>
          <section className="a-card a-panel" aria-labelledby="statuses-title">
            <h2 id="statuses-title">Statuses</h2>
            <ul className="a-list a-tight">
              <li>
                <span className="a-pill grey">Pending</span>
                <span className="a-m">Landed, payout not yet set</span>
              </li>
              <li>
                <span className="a-pill gold">Scheduled</span>
                <span className="a-m">Payout date set</span>
              </li>
              <li>
                <span className="a-pill green">Paid</span>
                <span className="a-m">Group share paid out</span>
              </li>
            </ul>
            <p className="a-m a-mt">Real payout timing is still being finalized with founding schools. Dates shown are placeholders.</p>
          </section>
        </div>
      </div>

      <p className="a-footnote">
        Sample admin, demo only. All dollar amounts are examples, not real figures. The $1,600 row is the example from the Sixth Gear site.
      </p>
    </>
  );
}
