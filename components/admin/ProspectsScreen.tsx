"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAdmin } from "./AdminProvider";
import { ProspectMap } from "./ProspectMap";
import {
  GROUPS,
  ROLES,
  canEditProspect,
  canWorkProspects,
  prospectLockReason,
  roleGroup,
  shortDate,
  type GroupId,
} from "@/lib/admin-demo";
import {
  DEFAULT_RADIUS,
  PROSPECT_CATEGORIES,
  PROSPECT_STATUSES,
  RADIUS_OPTIONS,
  STATUS_LABEL,
  STATUS_TONE,
  compareProspects,
  countProspects,
  inRadius,
  ownerLabel,
  prospectList,
  type Prospect,
  type ProspectCategory,
  type ProspectStatus,
  type RadiusMiles,
} from "@/lib/prospects";

export function ProspectsScreen() {
  const { state, dispatch } = useAdmin();
  const roleLabel = ROLES.find((r) => r.id === state.role)?.label ?? "";
  const group = roleGroup(state.role);
  const canWork = canWorkProspects(state.role);

  const [radius, setRadius] = useState<RadiusMiles>(DEFAULT_RADIUS);
  const [categories, setCategories] = useState<ProspectCategory[]>([...PROSPECT_CATEGORIES]);
  const [statusFilter, setStatusFilter] = useState<"all" | ProspectStatus>("all");
  const [query, setQuery] = useState("");
  const [hideClosed, setHideClosed] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [claimGroup, setClaimGroup] = useState<GroupId>("boosters");
  const detailRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const inRing = useMemo(
    () => prospectList(state.prospects).filter((p) => inRadius(p, radius)),
    [state.prospects, radius],
  );
  const counts = countProspects(inRing);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inRing
      .filter((p) => categories.includes(p.category))
      .filter((p) => (statusFilter === "all" ? true : p.status === statusFilter))
      .filter((p) => (hideClosed ? p.status !== "onboarded" && p.status !== "declined" : true))
      .filter((p) => (q ? p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || ownerLabel(p.owner).toLowerCase().includes(q) : true))
      .sort((a, b) => compareProspects(a, b, state.prospects));
  }, [inRing, categories, statusFilter, hideClosed, query, state.prospects]);

  const selected = visible.find((p) => p.id === selectedId) ?? visible[0] ?? null;

  useEffect(() => {
    if (selected && selected.id !== selectedId) setSelectedId(selected.id);
  }, [selected, selectedId]);

  function select(id: string) {
    setSelectedId(id);
    rowRefs.current[id]?.scrollIntoView({ block: "nearest", behavior: "instant" });
    detailRef.current?.focus();
  }

  function toggleCategory(category: ProspectCategory) {
    setCategories((cur) => (cur.includes(category) ? cur.filter((c) => c !== category) : [...cur, category]));
  }

  const lock = selected ? prospectLockReason(state.role, selected) : null;
  const editable = selected ? canEditProspect(state.role, selected) : false;

  return (
    <>
      <div className="a-page-h a-page-h-tight">
        <div>
          <p className="a-eyebrow">/demo/admin · Prospects</p>
          <h1>Sponsor prospects</h1>
          <p className="a-sub">
            Nearby fictional businesses around Riverside High. Mark each not contacted, contacted, onboarded, or declined.
            Viewing as {roleLabel}.
          </p>
        </div>
        <span className="a-sample">Sample data</span>
      </div>

      <p className="a-note">
        Fictional sample businesses around Riverside High for this demo. Changes stay in your browser and reset with Reset demo.
      </p>

      {!canWork && (
        <p className="a-note">
          Viewing as School: you can see the map, list, and counts. Working the call list stays with Boosters and Cheer.
          Onboarded prospects land in the <Link href="/demo/admin/sponsors">sponsor queue</Link> for approval.
        </p>
      )}

      <div className="a-kpis a-pkpis">
        <div className="a-kpi">
          <div className="k">In radius</div>
          <div className="v">{counts.total}</div>
          <div className="d">Within {radius} miles</div>
        </div>
        <div className="a-kpi">
          <div className="k">Not contacted</div>
          <div className="v">{counts.not_contacted}</div>
          <div className="d">Open, no call yet</div>
        </div>
        <div className="a-kpi">
          <div className="k">Contacted</div>
          <div className="v">{counts.contacted}</div>
          <div className="d">Owned or in progress</div>
        </div>
        <div className="a-kpi">
          <div className="k">Onboarded</div>
          <div className="v">{counts.onboarded}</div>
          <div className="d">Captured or sent to vetting</div>
        </div>
        <div className="a-kpi">
          <div className="k">Declined</div>
          <div className="v">{counts.declined}</div>
          <div className="d">Passed for now</div>
        </div>
      </div>

      <div className="a-pfilters">
        <label>
          Radius
          <select className="a-sel" value={radius} onChange={(e) => setRadius(Number(e.target.value) as RadiusMiles)} aria-label="Radius in miles">
            {RADIUS_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "mile" : "miles"}
              </option>
            ))}
          </select>
        </label>
        <div className="a-pchips a-status-pills" role="group" aria-label="Status filter">
          <button type="button" className={statusFilter === "all" ? "on" : ""} aria-pressed={statusFilter === "all"} onClick={() => setStatusFilter("all")}>
            All statuses
          </button>
          {PROSPECT_STATUSES.map((s) => (
            <button key={s} type="button" className={statusFilter === s ? "on" : ""} aria-pressed={statusFilter === s} onClick={() => setStatusFilter(s)}>
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
        <label className="a-psearch">
          Search
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Business, category, owner" aria-label="Search prospects" />
        </label>
        <label className="a-phide">
          <input type="checkbox" checked={hideClosed} onChange={(e) => setHideClosed(e.target.checked)} />
          Hide onboarded and declined
        </label>
        <button
          type="button"
          className="a-btn"
          onClick={() => {
            setRadius(DEFAULT_RADIUS);
            setCategories([...PROSPECT_CATEGORIES]);
            setStatusFilter("all");
            setQuery("");
            setHideClosed(false);
          }}
        >
          Reset filters
        </button>
      </div>

      <div className="a-pchips" role="group" aria-label="Categories">
        {PROSPECT_CATEGORIES.map((category) => {
          const on = categories.includes(category);
          return (
            <button key={category} type="button" className={on ? "on" : ""} aria-pressed={on} onClick={() => toggleCategory(category)}>
              {category}
            </button>
          );
        })}
      </div>

      <div className="a-pgrid">
        <section className="a-card a-panel" aria-labelledby="map-title">
          <div className="a-ph">
            <h2 id="map-title">Campus map</h2>
            <span className="a-m">{radius}-mile ring · sample streets</span>
          </div>
          <ProspectMap prospects={visible} radius={radius} selectedId={selected?.id ?? null} onSelect={select} />
        </section>

        <section className="a-card a-panel a-plist" aria-labelledby="list-title">
          <div className="a-ph">
            <h2 id="list-title">Call list</h2>
            <span className="a-m">{visible.length} shown · open first, then category fit, then closer</span>
          </div>
          {visible.length === 0 ? (
            <div className="a-empty">
              <p className="a-b">No prospects match these filters.</p>
              <p className="a-m">Clear search, status, and category filters to see the call list again.</p>
              <button
                type="button"
                className="a-btn pri"
                onClick={() => {
                  setRadius(DEFAULT_RADIUS);
                  setCategories([...PROSPECT_CATEGORIES]);
                  setStatusFilter("all");
                  setQuery("");
                  setHideClosed(false);
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="a-prows">
              {visible.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    ref={(el) => {
                      rowRefs.current[p.id] = el;
                    }}
                    className={`a-prow${selected?.id === p.id ? " sel" : ""}`}
                    aria-pressed={selected?.id === p.id}
                    onClick={() => select(p.id)}
                  >
                    <span className="a-b">{p.name}</span>
                    <span className={`a-pill ${STATUS_TONE[p.status]}`}>{STATUS_LABEL[p.status]}</span>
                    <span className="a-m">
                      {p.category} · {p.distance_miles.toFixed(1)} mi · {ownerLabel(p.owner)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {visible.length > 0 && selected && (
        <ProspectDetail
          prospect={selected}
          editable={editable}
          lock={lock}
          canWork={canWork}
          group={group}
          claimGroup={claimGroup}
          setClaimGroup={setClaimGroup}
          detailRef={detailRef}
        />
      )}

    </>
  );
}

function ProspectDetail({
  prospect,
  editable,
  lock,
  canWork,
  group,
  claimGroup,
  setClaimGroup,
  detailRef,
}: {
  prospect: Prospect;
  editable: boolean;
  lock: string | null;
  canWork: boolean;
  group: GroupId | null;
  claimGroup: GroupId;
  setClaimGroup: (g: GroupId) => void;
  detailRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { state, dispatch, resetSeqRef } = useAdmin();
  const pending = prospect.sponsor_id ? state.sponsors[prospect.sponsor_id] : null;
  const bornResetSeq = useRef(resetSeqRef.current);

  return (
    <section className="a-card a-panel a-pdetail" aria-labelledby="detail-title" ref={detailRef} tabIndex={-1}>
      <div className="a-ph a-ph-wrap">
        <h2 id="detail-title">{prospect.name}</h2>
        <span className={`a-pill ${STATUS_TONE[prospect.status]}`}>{STATUS_LABEL[prospect.status]}</span>
      </div>
      <p className="a-m">
        {prospect.category} · {prospect.distance_miles.toFixed(1)} miles from Riverside High
        {prospect.last_touched_at ? ` · Last touched ${shortDate(prospect.last_touched_at)}` : " · Not touched yet"}
      </p>
      {prospect.sponsor_id && !prospect.sponsor_id.startsWith("draft-") && (
        <p className="a-m a-mt">Linked to the current sample program sponsor.</p>
      )}
      {pending?.decision === "waiting" && (
        <p className="a-note">
          Pending school vetting. Open the <Link href="/demo/admin/sponsors">sponsor queue</Link> to approve or decline.
        </p>
      )}
      {lock && <p className="a-note">{lock}</p>}

      <div className="a-pfields">
        <label>
          Status
          <select
            className="a-sel"
            value={prospect.status}
            disabled={!editable}
            onChange={(e) => dispatch({ type: "prospectUpdate", id: prospect.id, status: e.target.value as ProspectStatus })}
          >
            {PROSPECT_STATUSES.map((s) => (
              <option key={s} value={s} disabled={s === "onboarded" && !prospect.owner}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Owner
          <input value={ownerLabel(prospect.owner)} readOnly aria-label="Owner" />
        </label>
        <label className="a-pnotes">
          Notes
          <textarea
            key={prospect.id}
            defaultValue={prospect.notes}
            disabled={!editable}
            rows={3}
            onBlur={(e) => {
              if (bornResetSeq.current !== resetSeqRef.current) return;
              if (e.target.value !== prospect.notes) dispatch({ type: "prospectUpdate", id: prospect.id, notes: e.target.value });
            }}
          />
        </label>
      </div>

      {canWork && editable && !prospect.owner && (
        <div className="a-acts a-mt">
          {group ? (
            <button type="button" className="a-btn sm pri" onClick={() => dispatch({ type: "prospectClaim", id: prospect.id, group })}>
              Claim for {GROUPS[group].short}
            </button>
          ) : (
            <>
              <select className="a-sel" value={claimGroup} onChange={(e) => setClaimGroup(e.target.value as GroupId)} aria-label="Selling group">
                <option value="boosters">Boosters</option>
                <option value="cheer">Cheer</option>
              </select>
              <button type="button" className="a-btn sm pri" onClick={() => dispatch({ type: "prospectClaim", id: prospect.id, group: claimGroup })}>
                Claim
              </button>
            </>
          )}
        </div>
      )}

      {canWork && editable && prospect.status !== "onboarded" && prospect.owner && (
        <div className="a-mt">
          <button
            type="button"
            className="a-btn sm pri"
            onClick={() => dispatch({ type: "prospectUpdate", id: prospect.id, status: "onboarded" })}
          >
            Mark onboarded
          </button>
        </div>
      )}
    </section>
  );
}
