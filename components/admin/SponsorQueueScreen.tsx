"use client";

import Link from "next/link";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useAdmin } from "./AdminProvider";
import { ClaimPicker } from "./ClaimPicker";
import {
  AD_CHECKS,
  CLAIM_DAYS,
  EXPIRING_SOON_DAYS,
  GROUPS,
  LEVELS,
  ROLES,
  TIERS,
  adChecksPassed,
  businessName,
  canActOnClaim,
  claimDaysLeft,
  claimExpires,
  dealRows,
  goldFullMessage,
  goldIsFull,
  isAdminRole,
  overCapGoldSponsors,
  money,
  plural,
  seedState,
  shortDate,
  sponsorCatalog,
  sponsorGroup,
  tierPrice,
  type Claim,
  type ClaimStatus,
  type Decision,
  type LevelId,
  type SponsorState,
  type TierId,
} from "@/lib/admin-demo";

const CLAIM_TONE: Record<ClaimStatus, string> = { claimed: "", pitched: "gold", landed: "green", released: "grey" };

function adPill(passed: number) {
  if (passed >= 5) return <span className="a-pill green">{passed} of 5</span>;
  if (passed === 4) return <span className="a-pill gold">{passed} of 5</span>;
  return <span className="a-pill burg">Needs review</span>;
}

function groupCell(status: ClaimStatus, groupShort: string) {
  const sub = status === "landed" ? `Landed by ${groupShort}` : status === "pitched" ? "Claimed, pitched" : "Claimed";
  return (
    <div>
      <span className="a-b">{groupShort}</span>
      <div className="a-m">{sub}</div>
    </div>
  );
}

export function SponsorQueueScreen() {
  const { state, dispatch, announce } = useAdmin();
  const seed = useMemo(() => seedState(), []);
  const [tab, setTab] = useState<Decision>("waiting");
  const [picked, setPicked] = useState<string | null>(null);
  const focusIntent = useRef<{ kind: "panel" | "row" | "tab" | "group"; id: string } | null>(null);
  const decider = isAdminRole(state.role);
  const roleLabel = ROLES.find((r) => r.id === state.role)?.label ?? "";

  const catalog = sponsorCatalog(state);
  const byDecision = (d: Decision) => catalog.filter((s) => state.sponsors[s.id]?.decision === d);
  const waiting = byDecision("waiting");
  const approved = byDecision("approved");
  const declined = byDecision("declined");
  const dealStatus = new Map(dealRows(state).map((d) => [d.id, d.status]));

  const shown = tab === "waiting" ? waiting : tab === "approved" ? approved : declined;
  const selected = tab === "waiting" ? (waiting.find((s) => s.id === picked) ?? null) : null;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "claims" || window.location.hash === "#claims") {
      document.getElementById("claims")?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    if (tab !== "waiting") setPicked(null);
  }, [tab]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (document.querySelector("[role='dialog']")) return;
      event.preventDefault();
      focusIntent.current = { kind: "row", id: selected.id };
      setPicked(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  useLayoutEffect(() => {
    const intent = focusIntent.current;
    if (!intent) return;
    focusIntent.current = null;
    if (intent.kind === "panel") {
      document.querySelector<HTMLInputElement>(`#ad-check-${intent.id} input[type="checkbox"]`)?.focus();
      return;
    }
    if (intent.kind === "tab") {
      document.querySelector<HTMLButtonElement>('.a-tabs button[aria-selected="true"]')?.focus();
      return;
    }
    if (intent.kind === "group") {
      document.getElementById(`group-confirmed-${intent.id}`)?.focus();
      return;
    }
    document.getElementById(`queue-toggle-${intent.id}`)?.focus();
  }, [picked, tab, state.sponsors]);

  useLayoutEffect(() => {
    if (!picked) return;
    const panel = document.getElementById(`ad-check-${picked}`);
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    const fullyVisible = rect.top >= 0 && rect.bottom <= window.innerHeight && rect.left >= 0 && rect.right <= window.innerWidth;
    if (!fullyVisible) panel.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  }, [picked]);

  function toggleRow(id: string) {
    if (picked === id) {
      focusIntent.current = { kind: "row", id };
      setPicked(null);
      return;
    }
    focusIntent.current = { kind: "panel", id };
    setPicked(id);
  }

  function decideRow(id: string, decision: "approved" | "declined", name: string, tier: TierId | null) {
    const index = waiting.findIndex((s) => s.id === id);
    const next = waiting[index + 1] ?? waiting[index - 1] ?? null;
    dispatch({ type: "decide", id, decision });
    if (decision === "approved") {
      announce(tier ? `Approving as ${TIERS[tier].label} · ${money(tierPrice(state, tier))} per season` : `${name} approved with ${AD_CHECKS.length} of ${AD_CHECKS.length} checks.`);
    } else {
      announce(`${name} declined.`);
    }
    setPicked(null);
    if (next) focusIntent.current = { kind: "row", id: next.id };
    else focusIntent.current = { kind: "tab", id: "waiting" };
  }

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Sponsor queue</p>
          <h1>Sponsor queue</h1>
          <p className="a-sub">
            Approve or decline “Become a sponsor” interest, set the tier and level, and confirm which group landed or holds the
            business. Viewing as {roleLabel}.
          </p>
        </div>
        <span className="a-sample">Sample data</span>
      </div>

      <div className="a-tabs" role="tablist" aria-label="Sponsor queue">
        {(
          [
            ["waiting", `Waiting · ${waiting.length}`],
            ["approved", `Approved · ${approved.length}`],
            ["declined", `Declined · ${declined.length}`],
          ] as [Decision, string][]
        ).map(([id, text]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
            {text}
          </button>
        ))}
        <Link className="tab-link" href="/demo/admin/sponsors?tab=claims">
          {`Business claims · ${state.claims.length}`}
        </Link>
      </div>

      {overCapGoldSponsors(state).length > 0 ? (
        <p className="a-note a-over-cap" role="status">
          {overCapGoldSponsors(state).length} Gold {overCapGoldSponsors(state).length === 1 ? "sponsor is" : "sponsors are"} over the cap and {overCapGoldSponsors(state).length === 1 ? "stays" : "stay"} saved:{" "}
          {overCapGoldSponsors(state)
            .map((item) => item.info.name)
            .join(", ")}
          . The fan program shows the first {state.sponsorTiers.goldCap}. Move an extra Gold to another tier, or raise the cap in Sponsor tiers.
        </p>
      ) : null}

      {!decider && (
        <p className="a-note">
          Viewing as {roleLabel}: the school and Sixth Gear set tiers and approve sponsors. You can claim, pitch and land businesses
          for your group below.
        </p>
      )}

      <section className="a-card a-panel a-queue" aria-label={`${tab} sponsors`}>
        {shown.length === 0 ? (
          <div className="a-empty">
            <p className="a-b">{tab === "waiting" ? "All caught up." : "Nothing here yet."}</p>
            <p className="a-m">
              {tab === "waiting" ? "Check Prospects to invite more local businesses." : "Decisions you make will show up in this list."}
            </p>
            {tab === "waiting" ? (
              <Link className="a-btn pri" href="/demo/admin/prospects">
                Open prospects
              </Link>
            ) : null}
          </div>
        ) : (
          <table className="a-table a-qt a-stack">
            <thead>
              <tr>
                <th>Business</th>
                <th>Tier</th>
                <th>Level</th>
                <th>Selling group</th>
                <th>{tab === "waiting" ? "Ad check" : tab === "approved" ? "Payout" : "Ad check"}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((s) => {
                const st = state.sponsors[s.id];
                const g = sponsorGroup(state, s.id);
                const isSel = tab === "waiting" && selected?.id === s.id;
                const edit = decider && tab === "waiting";
                const passed = adChecksPassed(st);
                const goldBlocked = goldIsFull(state) && st.tier === "gold";
                const approveReason = !decider
                  ? "Sixth Gear or the school approves"
                  : !st.tier
                    ? "Choose a tier first"
                    : goldBlocked
                      ? goldFullMessage(state)
                      : passed < AD_CHECKS.length
                        ? `Complete all ${AD_CHECKS.length} checks to approve`
                        : undefined;
                const approveWhyId = `approve-why-${s.id}`;
                const goldHelpId = `gold-full-${s.id}`;
                const showGoldHelp = goldIsFull(state) && st.tier !== "gold";
                const canEditTier = decider && (tab === "waiting" || tab === "approved");
                const panelId = `ad-check-${s.id}`;
                return (
                  <Fragment key={s.id}>
                  <tr
                    className={`${isSel ? "selrow is-open" : ""}${tab === "waiting" ? " a-queue-row" : ""}`}
                    onClick={
                      tab === "waiting"
                        ? (event) => {
                            const target = event.target as HTMLElement;
                            if (target.closest("button, a, input, select, textarea, label, summary")) return;
                            toggleRow(s.id);
                          }
                        : undefined
                    }
                  >
                    <td data-label="Business">
                      {tab === "waiting" ? (
                        <button
                          type="button"
                          id={`queue-toggle-${s.id}`}
                          className="a-link a-b a-queue-toggle"
                          aria-expanded={isSel}
                          aria-controls={isSel ? panelId : undefined}
                          onClick={() => toggleRow(s.id)}
                        >
                          {s.name}
                        </button>
                      ) : (
                        <span className="a-b">{s.name}</span>
                      )}
                      {st.tier ? <span className="tier-chip">{TIERS[st.tier].label}</span> : <span className="tier-chip">No tier</span>}
                      <div className="a-m">
                        {tab === "waiting"
                          ? `${shortDate(s.received)} · ${s.prospectId ? "prospect onboard" : "interest form"}`
                          : `${tab === "approved" ? "Approved" : "Declined"} ${st.decidedOn ? shortDate(st.decidedOn) : ""}`}
                      </div>
                      {tab === "approved" ? <ApprovalRecord sponsor={st} /> : null}
                      {tab === "approved" && overCapGoldSponsors(state).some((item) => item.id === s.id) ? (
                        <span className="a-chip wait">Over Gold cap</span>
                      ) : null}
                    </td>
                    <td data-label="Tier">
                      <select
                        className="a-sel"
                        aria-label={`Tier for ${s.name}`}
                        value={st.tier ?? ""}
                        disabled={!canEditTier}
                        aria-describedby={showGoldHelp ? goldHelpId : undefined}
                        onChange={(e) => dispatch({ type: "tier", id: s.id, tier: (e.target.value || null) as TierId | null })}
                      >
                        <option value="">Choose…</option>
                        {(Object.keys(TIERS) as TierId[]).map((t) => (
                          <option key={t} value={t} disabled={t === "gold" && goldIsFull(state) && st.tier !== "gold"}>
                            {TIERS[t].label} · {money(tierPrice(state, t))}
                          </option>
                        ))}
                      </select>
                      {showGoldHelp ? (
                        <p className="a-m gold-full-help" id={goldHelpId}>
                          {goldFullMessage(state)}
                        </p>
                      ) : null}
                    </td>
                    <td data-label="Level">
                      <select
                        className="a-sel"
                        aria-label={`Level for ${s.name}`}
                        value={st.level}
                        disabled={!edit}
                        onChange={(e) => dispatch({ type: "level", id: s.id, level: e.target.value as LevelId })}
                      >
                        {(Object.keys(LEVELS) as LevelId[]).map((l) => (
                          <option key={l} value={l}>
                            {LEVELS[l].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td data-label="Selling group">
                      {g ? (
                        groupCell(g.status, GROUPS[g.group].short)
                      ) : (
                        <div>
                          <span className="a-m">Not assigned</span> {tab === "waiting" && <ClaimPicker businessId={s.id} label="Assign" />}
                        </div>
                      )}
                    </td>
                    <td data-label={tab === "approved" ? "Payout" : "Ad check"}>
                      {tab === "approved" ? (
                        dealStatus.has(s.id) ? (
                          <span className={`a-pill ${dealStatus.get(s.id) === "paid" ? "green" : dealStatus.get(s.id) === "scheduled" ? "gold" : "grey"}`}>
                            {dealStatus.get(s.id) === "paid" ? "Paid" : dealStatus.get(s.id) === "scheduled" ? "Scheduled" : "Pending"}
                          </span>
                        ) : (
                          <span className="a-m">No landed deal yet</span>
                        )
                      ) : (
                        adPill(adChecksPassed(st))
                      )}
                    </td>
                    <td className="a-end">
                      <span className="a-acts">
                        {tab === "waiting" ? (
                          <>
                            <button
                              type="button"
                              className="a-btn sm pri"
                              disabled={Boolean(approveReason)}
                              title={approveReason}
                              aria-describedby={approveReason ? approveWhyId : undefined}
                              onClick={() => decideRow(s.id, "approved", s.name, st.tier)}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="a-btn sm"
                              disabled={!decider}
                              onClick={() => decideRow(s.id, "declined", s.name, st.tier)}
                            >
                              Decline
                            </button>
                          </>
                        ) : decider && st.decision !== (seed.sponsors[s.id]?.decision ?? "waiting") ? (
                          <button
                            type="button"
                            className="a-btn sm"
                            onClick={() => {
                              dispatch({ type: "decide", id: s.id, decision: "waiting" });
                              announce(`${s.name} moved back to the waiting list.`);
                            }}
                          >
                            Undo
                          </button>
                        ) : (
                          <span className="a-m">—</span>
                        )}
                      </span>
                      {tab === "waiting" && st.tier && !approveReason ? (
                        <span className="a-m a-approve-why">
                          Approving as {TIERS[st.tier].label} · {money(tierPrice(state, st.tier))} per season
                        </span>
                      ) : null}
                      {tab === "waiting" && approveReason ? (
                        <span id={approveWhyId} className="a-m a-approve-why">
                          {approveReason}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                  {isSel ? (
                    <tr className="selrow a-ck-expand">
                      <td colSpan={6}>
                        <AdCheckPanel
                          id={panelId}
                          sponsorId={s.id}
                          name={s.name}
                          sponsor={st}
                          group={g}
                          decider={decider}
                          onCheck={(index) => dispatch({ type: "check", id: s.id, index })}
                          onConfirmGroup={() => {
                            dispatch({ type: "confirmGroup", id: s.id });
                            announce(`Selling group confirmed for ${s.name}.`);
                            focusIntent.current = { kind: "group", id: s.id };
                          }}
                        />
                      </td>
                    </tr>
                  ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <ClaimsPanel />

      <p className="a-footnote">Sample admin, demo only. Tier names, ad-policy wording and amounts are placeholders. Businesses are fictional.</p>
    </>
  );
}

function AdCheckPanel({
  id,
  sponsorId,
  name,
  sponsor,
  group,
  decider,
  onCheck,
  onConfirmGroup,
}: {
  id: string;
  sponsorId: string;
  name: string;
  sponsor: SponsorState;
  group: ReturnType<typeof sponsorGroup>;
  decider: boolean;
  onCheck: (index: number) => void;
  onConfirmGroup: () => void;
}) {
  return (
    <div id={id} className="a-ckstrip" aria-label={`Ad policy checklist for ${name}`}>
      <span className="a-b">Ad checks for {name}</span>
      {AD_CHECKS.map((label, i) => (
        <label key={label} className={`a-ck-item${sponsor.checks[i] ? " ok" : ""}`}>
          <input type="checkbox" checked={sponsor.checks[i]} disabled={!decider} onChange={() => onCheck(i)} />
          <span>{label}</span>
        </label>
      ))}
      <span className="a-sample">placeholder wording</span>
      {group ? (
        sponsor.groupConfirmed ? (
          <span className="a-pill green a-ml" id={`group-confirmed-${sponsorId}`} tabIndex={-1}>
            Group confirmed: {GROUPS[group.group].short}
          </span>
        ) : (
          <button type="button" className="a-btn sm a-ml" disabled={!decider} onClick={onConfirmGroup}>
            Confirm group: {GROUPS[group.group].short}
          </button>
        )
      ) : (
        <span className="a-m a-ml">No selling group yet. Use Assign above.</span>
      )}
    </div>
  );
}

function ApprovalRecord({ sponsor }: { sponsor: SponsorState }) {
  const checks = sponsor.approvedChecks ?? sponsor.checks;
  const passed = checks.filter(Boolean).length;
  const who = ROLES.find((role) => role.id === sponsor.approvedBy)?.label;
  const when = sponsor.decidedOn ? shortDate(sponsor.decidedOn) : "";
  return (
    <details className="a-approve-rec">
      <summary>
        {passed} of {AD_CHECKS.length} checks · approved {when}
        {who ? ` · ${who}` : ""}
      </summary>
      <ul>
        {AD_CHECKS.map((label, i) => (
          <li key={label}>
            {checks[i] ? "Passed" : "Not passed"}: {label}
          </li>
        ))}
      </ul>
    </details>
  );
}

function ClaimsPanel() {
  const { state, dispatch, announce } = useAdmin();
  const role = state.role;

  function timeLeft(c: Claim) {
    if (c.status === "landed") return <span className="a-m">Landed · {GROUPS[c.group].short}</span>;
    if (c.status === "released") {
      const expired = c.releasedOn !== null && c.releasedOn >= claimExpires(c);
      return <span className="a-m">{expired ? "Expired" : "Released"} · open to any group</span>;
    }
    const left = claimDaysLeft(c);
    const pct = Math.max(0, Math.min(100, Math.round((left / CLAIM_DAYS) * 100)));
    return (
      <>
        <span className="a-days" style={left <= 2 ? { color: "var(--burg)" } : undefined}>
          {left < 0 ? "Expired" : `${plural(left, "day")} left`}
        </span>
        <div className={`a-bar${left <= EXPIRING_SOON_DAYS ? " low" : ""}`} aria-hidden="true">
          <i style={{ width: pct + "%" }} />
        </div>
      </>
    );
  }

  return (
    <section className="a-card a-panel a-claims" id="claims" aria-labelledby="claims-title">
      <div className="a-ph a-ph-wrap">
        <h2 id="claims-title">Business claims</h2>
        <span className="a-m">
          A claim lasts <b>{CLAIM_DAYS} days</b>, so two groups don’t pitch the same business. <b>Claimed</b> → <b>Pitched</b> →{" "}
          <b>Landed</b> or <b>Released</b>
        </span>
      </div>
      <table className="a-table a-ct a-stack">
        <thead>
          <tr>
            <th>Business</th>
            <th>Held by</th>
            <th>Status</th>
            <th>Claimed</th>
            <th>Expires</th>
            <th>Time left</th>
            <th>
              <span className="a-vh">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {state.claims.map((c) => {
            const active = c.status === "claimed" || c.status === "pitched";
            const mine = canActOnClaim(role, c);
            return (
              <tr key={c.id}>
                <td data-label="Business" className="a-b">
                  {businessName(c.id, state)}
                </td>
                <td data-label="Held by">{GROUPS[c.group].short}</td>
                <td data-label="Status">
                  <span className={`a-pill ${CLAIM_TONE[c.status]}`}>{c.status[0].toUpperCase() + c.status.slice(1)}</span>
                </td>
                <td data-label="Claimed">{shortDate(c.claimedOn)}</td>
                <td data-label="Expires">{c.status === "landed" ? "—" : shortDate(claimExpires(c))}</td>
                <td data-label="Time left">{timeLeft(c)}</td>
                <td className="a-end">
                  <span className="a-acts">
                    {active && mine && (
                      <>
                        <button
                          type="button"
                          className="a-btn sm pri"
                          onClick={() => {
                            dispatch({ type: "advanceClaim", id: c.id });
                            announce(c.status === "claimed" ? `${businessName(c.id, state)} marked pitched.` : `${businessName(c.id, state)} marked landed.`);
                          }}
                        >
                          {c.status === "claimed" ? "Mark pitched" : "Mark landed"}
                        </button>
                        <button
                          type="button"
                          className="a-btn sm"
                          onClick={() => {
                            dispatch({ type: "release", id: c.id });
                            announce(`${businessName(c.id, state)} released.`);
                          }}
                        >
                          Release
                        </button>
                      </>
                    )}
                    {c.status === "released" && <ClaimPicker businessId={c.id} label="Claim" />}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
