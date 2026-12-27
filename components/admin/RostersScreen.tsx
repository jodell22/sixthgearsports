"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { canEditRosters } from "@/lib/admin-demo";
import { playerInitials } from "@/lib/demo-data";
import {
  CLASS_YEARS,
  POSITIONS,
  SAMPLE_CSV,
  classLabel,
  csvPlayers,
  parseRosterCsv,
  playerHasPhoto,
  playersNeedingPhotos,
  type ClassYear,
  type RosterPlayer,
  type TeamSide,
} from "@/lib/game-day";
import { useAdmin } from "./AdminProvider";
import { ConfirmDialog, Field, SideDrawer } from "./AdminDialogs";
import { PhotoCropDialog } from "./PhotoCropDialog";

type Tab = "home" | "away" | "removals";

function readTab(): Tab {
  if (typeof window === "undefined") return "home";
  const tab = new URLSearchParams(window.location.search).get("tab");
  if (tab === "away" || tab === "removals") return tab;
  return "home";
}

export function RostersScreen() {
  const { state, dispatch, announce } = useAdmin();
  const canEdit = canEditRosters(state.role);
  const [tab, setTab] = useState<Tab>("home");
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState("all");
  const [needPhoto, setNeedPhoto] = useState(false);
  const [editing, setEditing] = useState<RosterPlayer | null>(null);
  const [photoFor, setPhotoFor] = useState<RosterPlayer | null>(null);
  const [hiding, setHiding] = useState<RosterPlayer | null>(null);
  const [csvOpen, setCsvOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setTab(readTab());
    const onPop = () => setTab(readTab());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function selectTab(next: Tab) {
    setTab(next);
    const url = next === "home" ? "/demo/admin/rosters" : `/demo/admin/rosters?tab=${next}`;
    window.history.replaceState(null, "", url);
  }

  const missing = playersNeedingPhotos(state.rosters);
  const pending = state.rosters.removalRequests.filter((r) => r.status === "pending" || r.status === "waiting").length;
  const team: TeamSide = tab === "away" ? "away" : "home";
  const list = tab === "removals" ? [] : state.rosters[team];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((p) => {
      if (needPhoto && (p.status === "hidden" || playerHasPhoto(p))) return false;
      if (position !== "all" && p.position !== position) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.number.includes(q) || p.position.toLowerCase().includes(q);
    });
  }, [list, needPhoto, position, query]);

  const status = state.rosters.publishStatus;
  const draftCount = [...state.rosters.home, ...state.rosters.away].filter((p) => p.status === "draft").length;

  function openNew() {
    setErrors({});
    setEditing({
      id: `${team}-new-${Date.now()}`,
      team,
      number: "",
      name: "",
      classYear: "Jr.",
      position: "WR",
      status: "draft",
      photoDataUrl: null,
      source: "staff",
    });
  }

  function savePlayer() {
    if (!editing) return;
    const next: Record<string, string> = {};
    const num = Number(editing.number);
    if (!editing.number.trim() || !Number.isInteger(num) || num < 0 || num > 99) next.number = "Add a jersey number (0–99).";
    const clash = state.rosters[editing.team].find((p) => p.number === editing.number.trim() && p.id !== editing.id);
    if (clash) next.number = `Jersey #${editing.number} is already assigned to ${clash.name}.`;
    if (!editing.name.trim()) next.name = "Enter a player name.";
    setErrors(next);
    if (Object.keys(next).length) return;
    dispatch({ type: "rosterSavePlayer", player: { ...editing, number: editing.number.trim(), name: editing.name.trim() } });
    announce(`${editing.name.trim()} saved. Review and publish to update the fan program.`);
    setEditing(null);
  }

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Game Day</p>
          <h1>Rosters</h1>
          <p className="a-sub">Entered by school staff or uploaded by CSV. Review all student entries before publishing to the fan program.</p>
        </div>
        <div className="a-head-acts">
          {canEdit ? (
            <>
              <button type="button" className="a-btn" onClick={() => setCsvOpen(true)}>
                Import CSV
              </button>
              <button type="button" className="a-btn pri" onClick={openNew}>
                + Add player
              </button>
            </>
          ) : null}
          <Link className="a-text-link" href="/demo#roster">
            Preview in fan program ↗
          </Link>
        </div>
      </div>

      {!canEdit ? <p className="a-note">Viewing as {state.role === "boosters" ? "Booster club" : "Cheer"} — switch to School to edit rosters.</p> : null}

      <div className="a-workflow">
        <ol>
          <li className={status === "draft" ? "on" : ""}>1. Draft</li>
          <li className={status === "reviewed" ? "on" : ""}>2. Reviewed{draftCount ? ` (${draftCount} draft players)` : ""}</li>
          <li className={status === "published" ? "on" : ""}>3. Published</li>
        </ol>
        {canEdit && status === "draft" ? (
          <button
            type="button"
            className="a-btn pri"
            onClick={() => {
              dispatch({ type: "rosterMarkReviewed" });
              announce("Roster marked reviewed. Publish when you are ready.");
            }}
          >
            Mark reviewed
          </button>
        ) : null}
        {canEdit && status === "reviewed" ? (
          <button
            type="button"
            className="a-btn pri"
            onClick={() => {
              dispatch({ type: "rosterPublish" });
              announce("Roster published to the fan program.");
            }}
          >
            Publish to fan program
          </button>
        ) : null}
        {status === "published" ? <span className="a-chip ok">Live in fan program · Updated Sep 18</span> : null}
      </div>

      <div className="a-toolbar">
        <div className="a-tabs" role="tablist" aria-label="Roster teams">
          <button type="button" role="tab" aria-selected={tab === "home"} className={tab === "home" ? "on" : ""} onClick={() => selectTab("home")}>
            Home · Hawks ({state.rosters.home.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === "away"} className={tab === "away" ? "on" : ""} onClick={() => selectTab("away")}>
            Visitors · Lions ({state.rosters.away.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === "removals"} className={tab === "removals" ? "on" : ""} onClick={() => selectTab("removals")}>
            Removal requests {pending > 0 ? <span className="n">{pending}</span> : null}
          </button>
        </div>
      </div>

      {tab === "removals" ? (
        <RemovalPanel canEdit={canEdit} />
      ) : (
        <>
          <div className="a-toolbar">
            <label className="a-search">
              <span className="a-vh">Search roster</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, # or position" />
            </label>
            <label>
              <span className="a-vh">Position</span>
              <select className="a-sel" value={position} onChange={(e) => setPosition(e.target.value)} aria-label="Position">
                <option value="all">All positions</option>
                {POSITIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className={`a-filter-chip${needPhoto ? " on" : ""}`} aria-pressed={needPhoto} onClick={() => setNeedPhoto((v) => !v)}>
              {missing.length} {missing.length === 1 ? "player needs" : "players need"} photos
            </button>
          </div>

          {rows.length === 0 ? (
            <div className="a-empty">
              <p className="a-b">No players match these filters.</p>
              <p className="a-m">Clear the search or add a player.</p>
              <button
                type="button"
                className="a-btn pri"
                onClick={() => {
                  setQuery("");
                  setPosition("all");
                  setNeedPhoto(false);
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="a-card">
              <table className="a-table a-stack">
                <thead>
                  <tr>
                    <th>Player</th>
                    <th>#</th>
                    <th>Class</th>
                    <th>Pos</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((player) => (
                    <tr key={player.id}>
                      <td data-label="Player">
                        <span className="a-player">
                          <PlayerThumb player={player} />
                          <span>
                            <span className="a-b">{player.name}</span>
                            {player.source === "csv" && !playerHasPhoto(player) ? <div className="a-m">Added via CSV import</div> : null}
                          </span>
                        </span>
                      </td>
                      <td data-label="#">
                        <span className="a-jersey">{player.number}</span>
                      </td>
                      <td data-label="Class">{player.classYear}</td>
                      <td data-label="Pos">{player.position}</td>
                      <td data-label="Status">
                        <span className={`a-chip ${player.status === "published" ? "ok" : player.status === "draft" ? "draft" : "draft"}`}>
                          {player.status === "published" ? "Published" : player.status === "draft" ? "Draft" : "Hidden"}
                        </span>
                      </td>
                      <td className="a-end">
                        <span className="a-acts">
                          {canEdit ? (
                            <>
                              <button type="button" className={`a-btn sm${playerHasPhoto(player) ? "" : " pri"}`} onClick={() => setPhotoFor(player)}>
                                {playerHasPhoto(player) ? "Edit photo" : "Add photo"}
                              </button>
                              <button type="button" className="a-btn sm" onClick={() => { setErrors({}); setEditing({ ...player }); }}>
                                Edit
                              </button>
                              <button type="button" className="a-btn sm" onClick={() => setHiding(player)}>
                                {player.status === "hidden" ? "Restore" : "Hide"}
                              </button>
                            </>
                          ) : (
                            <span className="a-m">View only</span>
                          )}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {editing ? (
        <SideDrawer
          title={state.rosters[editing.team].some((p) => p.id === editing.id) ? "Edit player" : "Add player"}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className="a-btn" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="button" className="a-btn pri" onClick={savePlayer}>
                Save
              </button>
            </>
          }
        >
          <Field label="Jersey #" error={errors.number}>
            <input value={editing.number} inputMode="numeric" onChange={(e) => setEditing({ ...editing, number: e.target.value })} />
          </Field>
          <Field label="Name" error={errors.name}>
            <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </Field>
          <Field label="Class year">
            <select value={editing.classYear} onChange={(e) => setEditing({ ...editing, classYear: e.target.value as ClassYear })}>
              {CLASS_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y} · {classLabel(y)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Position">
            <select value={editing.position} onChange={(e) => setEditing({ ...editing, position: e.target.value })}>
              {POSITIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Team">
            <select value={editing.team} onChange={(e) => setEditing({ ...editing, team: e.target.value as TeamSide })}>
              <option value="home">Hawks</option>
              <option value="away">Lions</option>
            </select>
          </Field>
        </SideDrawer>
      ) : null}

      {photoFor ? (
        <PhotoCropDialog
          player={photoFor}
          teamLabel={photoFor.team === "home" ? "Hawks" : "Lions"}
          onCancel={() => setPhotoFor(null)}
          onSave={(dataUrl) => {
            dispatch({ type: "rosterPhoto", id: photoFor.id, photoDataUrl: dataUrl });
            announce(`Photo saved for ${photoFor.name.replace(/\.$/, "")}. Publish the roster to show it to fans.`);
            setPhotoFor(null);
          }}
          onRemove={() => {
            const before = state;
            dispatch({ type: "rosterPhoto", id: photoFor.id, photoDataUrl: null });
            announce(`Removed ${photoFor.name}'s photo. Their initials will appear on the roster instead.`, before);
            setPhotoFor(null);
          }}
        />
      ) : null}

      {hiding ? (
        <ConfirmDialog
          title={hiding.status === "hidden" ? `Restore #${hiding.number} ${hiding.name}?` : `Hide #${hiding.number} ${hiding.name} from the fan roster?`}
          body={hiding.status === "hidden" ? "They will show on the fan roster again after you publish." : "You can restore them anytime."}
          confirmLabel={hiding.status === "hidden" ? "Restore" : "Hide player"}
          danger={hiding.status !== "hidden"}
          onCancel={() => setHiding(null)}
          onConfirm={() => {
            const before = state;
            const hidden = hiding.status !== "hidden";
            dispatch({ type: "rosterHide", id: hiding.id, hidden });
            announce(hidden ? `Hid ${hiding.name} from the fan roster.` : `Restored ${hiding.name}.`, before);
            setHiding(null);
          }}
        />
      ) : null}

      {csvOpen ? <CsvDrawer team={team} onClose={() => setCsvOpen(false)} /> : null}
    </>
  );
}

function PlayerThumb({ player }: { player: RosterPlayer }) {
  const src = !player.hidePhoto ? player.photoDataUrl || player.photo : "";
  if (src) {
    return (
      <span className="a-thumb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" />
      </span>
    );
  }
  return (
    <span className="a-thumb initials" aria-hidden="true">
      {playerInitials(player.name)}
    </span>
  );
}

function RemovalPanel({ canEdit }: { canEdit: boolean }) {
  const { state, dispatch, announce } = useAdmin();
  return (
    <section className="a-card a-panel">
      <p className="a-note">Parents or guardians may request removal of a student’s name or photo from the public program at any time.</p>
      <table className="a-table a-stack">
        <thead>
          <tr>
            <th>Request</th>
            <th>Player</th>
            <th>Ask</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {state.rosters.removalRequests.map((req) => (
            <tr key={req.id}>
              <td data-label="Request">#{req.id}</td>
              <td data-label="Player">{req.playerLabel}</td>
              <td data-label="Ask">{req.detail}</td>
              <td data-label="Status">
                <span className={`a-chip ${req.status === "approved" ? "ok" : "wait"}`}>
                  {req.status === "approved" ? "Approved" : req.status === "waiting" ? "Waiting on parent" : "Pending"}
                </span>
              </td>
              <td className="a-end">
                {canEdit && req.status !== "approved" ? (
                  <span className="a-acts">
                    <button
                      type="button"
                      className="a-btn sm pri"
                      onClick={() => {
                        const before = state;
                        dispatch({ type: "removalApprove", id: req.id });
                        announce(req.kind === "hide_photo" ? `Hid photo for ${req.playerLabel}.` : `Removed ${req.playerLabel} from the fan roster.`, before);
                      }}
                    >
                      Approve & apply
                    </button>
                    {req.status === "pending" ? (
                      <button
                        type="button"
                        className="a-btn sm"
                        onClick={() => {
                          dispatch({ type: "removalAsk", id: req.id });
                          announce(`${req.id} marked waiting on parent.`);
                        }}
                      >
                        Ask for more info
                      </button>
                    ) : null}
                  </span>
                ) : (
                  <span className="a-m">{req.status === "approved" ? "Applied" : "View only"}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function CsvDrawer({ team, onClose }: { team: TeamSide; onClose: () => void }) {
  const { state, dispatch, announce } = useAdmin();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [fileError, setFileError] = useState("");
  const rows = text ? parseRosterCsv(text, state.rosters[team]) : [];
  const valid = rows.filter((r) => r.errors.length === 0);

  function load(next: string) {
    setFileError("");
    setText(next);
  }

  return (
    <SideDrawer
      title="Import CSV"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="a-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="a-btn pri"
            disabled={valid.length === 0}
            onClick={() => {
              dispatch({ type: "rosterImport", players: csvPlayers(rows, team) });
              announce(`Imported ${valid.length} ${valid.length === 1 ? "player" : "players"} as Draft.`);
              onClose();
            }}
          >
            Import {valid.length} valid {valid.length === 1 ? "player" : "players"} as Draft
          </button>
        </>
      }
    >
      <p>Upload a staff-maintained CSV. Imported players start as Draft with an initials placeholder until reviewed and published.</p>
      <div className="a-acts a-mt">
        <a className="a-btn" href="/demo/riverside-roster-template.csv" download>
          Download sample CSV
        </a>
        <button type="button" className="a-btn" onClick={() => load(SAMPLE_CSV)}>
          Load sample CSV (4 players)
        </button>
        <button type="button" className="a-btn" onClick={() => fileRef.current?.click()}>
          Choose .csv file
        </button>
      </div>
      <button
        type="button"
        className="a-drop"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          e.currentTarget.classList.add("is-over");
        }}
        onDragLeave={(e) => e.currentTarget.classList.remove("is-over")}
        onDrop={async (e) => {
          e.preventDefault();
          e.currentTarget.classList.remove("is-over");
          const file = e.dataTransfer.files?.[0];
          if (!file) return;
          if (!file.name.toLowerCase().endsWith(".csv")) {
            setFileError("Choose a .csv file.");
            return;
          }
          if (file.size > 1024 * 1024) {
            setFileError("That CSV is over 1 MB. Choose a smaller file.");
            return;
          }
          load(await file.text());
        }}
      >
        Drop a .csv here or choose a file
      </button>
      <input
        ref={fileRef}
        className="a-vh"
        type="file"
        accept=".csv,text/csv"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (!file.name.toLowerCase().endsWith(".csv")) {
            setFileError("Choose a .csv file.");
            return;
          }
          if (file.size > 1024 * 1024) {
            setFileError("That CSV is over 1 MB. Choose a smaller file.");
            return;
          }
          load(await file.text());
        }}
      />
      {fileError ? (
        <p className="a-field-err" role="alert">
          {fileError}
        </p>
      ) : null}
      {rows.length > 0 ? (
        <table className="a-table a-mt">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Class</th>
              <th>Pos</th>
              <th>Check</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.line}>
                <td>{row.jersey || "—"}</td>
                <td>{row.name || "—"}</td>
                <td>{row.classYear || "—"}</td>
                <td>{row.position || "—"}</td>
                <td>{row.errors.length ? <span className="a-field-err">{row.errors.join(" ")}</span> : <span className="a-chip ok">Ready</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="a-m a-mt">Choose a file or load the sample to preview rows before importing.</p>
      )}
    </SideDrawer>
  );
}
