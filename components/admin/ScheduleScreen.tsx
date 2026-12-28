"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { TODAY, canEditSchedule, longDate } from "@/lib/admin-demo";
import {
  gameWhen,
  needsReviewGames,
  opponentLabel,
  sourceLabel,
  type GameStatus,
  type ScheduleGame,
} from "@/lib/game-day";
import { useAdmin } from "./AdminProvider";
import { ConfirmDialog, Field, SideDrawer } from "./AdminDialogs";

type Filter = "all" | "needs_review" | "confirmed";

const EMPTY_GAME: ScheduleGame = {
  id: "",
  week: "",
  date: "2026-09-25",
  time: "7:00 PM",
  opponent: "",
  home: true,
  venue: "Riverside Stadium",
  theme: "",
  result: "",
  source: "staff",
  status: "needs_review",
};

function gameFieldsEqual(a: ScheduleGame, b: ScheduleGame) {
  return (
    a.week === b.week &&
    a.date === b.date &&
    a.time === b.time &&
    a.opponent === b.opponent &&
    a.home === b.home &&
    a.venue === b.venue &&
    a.theme === b.theme &&
    a.result === b.result &&
    a.status === b.status
  );
}

export function ScheduleScreen() {
  const { state, dispatch, announce, setLeaveGuard } = useAdmin();
  const canEdit = canEditSchedule(state.role);
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<ScheduleGame | null>(null);
  const [baseline, setBaseline] = useState<ScheduleGame | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [removing, setRemoving] = useState<ScheduleGame | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const saveRef = useRef<() => boolean>(() => false);
  const openerIdRef = useRef<string | null>(null);

  const review = needsReviewGames(state.schedule);
  const confirmed = state.schedule.filter((g) => g.status === "confirmed");
  const rows = useMemo(() => {
    const list = filter === "all" ? state.schedule : state.schedule.filter((g) => g.status === filter);
    return [...list].sort((a, b) => a.date.localeCompare(b.date) || a.week.localeCompare(b.week));
  }, [state.schedule, filter]);

  const dirty = Boolean(editing && baseline && !gameFieldsEqual(editing, baseline));

  function rememberOpener(id: string) {
    openerIdRef.current = id;
  }

  function restoreOpener() {
    const id = openerIdRef.current;
    openerIdRef.current = null;
    if (!id) return;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById(id)?.focus();
      });
    });
  }

  function openGame(game: ScheduleGame, openerId?: string) {
    if (openerId) rememberOpener(openerId);
    setErrors({});
    setLeaveOpen(false);
    setBaseline({ ...game });
    setEditing({ ...game });
  }

  function openNew() {
    openGame({ ...EMPTY_GAME, id: `game-${Date.now()}` }, "schedule-add-game");
  }

  function closeGame() {
    setLeaveOpen(false);
    setEditing(null);
    setBaseline(null);
    setErrors({});
    restoreOpener();
  }

  function requestCloseGame() {
    if (leaveOpen || removing) return;
    if (dirty) setLeaveOpen(true);
    else closeGame();
  }

  function saveGame() {
    if (!editing) return false;
    const next: Record<string, string> = {};
    if (!editing.week.trim()) next.week = "Enter a week label.";
    if (!editing.date) next.date = "Enter a date.";
    if (!editing.time.trim()) next.time = "Enter a kickoff time.";
    if (!editing.opponent.trim()) next.opponent = "Enter an opponent.";
    if (!editing.venue.trim()) next.venue = "Enter a venue.";
    setErrors(next);
    if (Object.keys(next).length) {
      window.requestAnimationFrame(() => {
        document.querySelector<HTMLElement>(".a-drawer [aria-invalid='true']")?.focus();
      });
      return false;
    }
    dispatch({ type: "scheduleSave", game: { ...editing, week: editing.week.trim(), opponent: editing.opponent.trim(), venue: editing.venue.trim() } });
    announce(state.schedule.some((g) => g.id === editing.id) ? `${editing.week} updated.` : `${editing.week} added to the schedule.`);
    closeGame();
    return true;
  }
  saveRef.current = saveGame;

  useEffect(() => {
    if (!dirty || !canEdit) {
      setLeaveGuard(null);
      return;
    }
    setLeaveGuard({
      title: "Save changes to this game?",
      body: "You changed this game. If you leave now, those changes are lost.",
      save: () => saveRef.current(),
      discard: () => closeGame(),
      saveLabel: "Save changes",
      discardLabel: "Discard",
    });
  }, [canEdit, dirty, setLeaveGuard]);

  useEffect(() => () => setLeaveGuard(null), [setLeaveGuard]);

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Game Day</p>
          <h1>Schedule</h1>
          <p className="a-sub">Pre-filled from public district schedules for staff to confirm before fans see changes.</p>
        </div>
        <div className="a-head-acts">
          {canEdit ? (
            <>
              <button
                type="button"
                className="a-btn"
                onClick={() => {
                  const before = state;
                  dispatch({ type: "scheduleImport" });
                  announce(state.scheduleImportedLate ? "Schedule is up to date — no new public games found." : "Imported 2 games from public schedule — review and confirm below.", before);
                }}
              >
                Import public schedule
              </button>
              <button type="button" id="schedule-add-game" className="a-btn pri" onClick={openNew}>
                + Add game
              </button>
            </>
          ) : null}
          <Link className="a-text-link" href="/demo#schedule">
            Preview in fan program ↗
          </Link>
        </div>
      </div>

      <p className="a-note">Public schedule import: Dates, times, and opponents were pre-filled from public sources. Confirm each game so staff know it’s verified.</p>
      {!canEdit ? <p className="a-note">Viewing as {state.role === "boosters" ? "Booster club" : "Cheer"} — switch to School to edit Game Day schedules.</p> : null}

      <div className="a-toolbar">
        <div className="a-tabs" role="tablist" aria-label="Schedule filter">
          {(
            [
              ["all", `All (${state.schedule.length})`],
              ["needs_review", `Needs review (${review.length})`],
              ["confirmed", `Confirmed (${confirmed.length})`],
            ] as [Filter, string][]
          ).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={filter === id} className={filter === id ? "on" : ""} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>
        {canEdit && review.length > 0 ? (
          <button
            type="button"
            className="a-btn pri"
            onClick={() => {
              dispatch({ type: "scheduleConfirmAll" });
              announce(`Confirmed ${review.length} imported games.`);
            }}
          >
            Confirm all ({review.length})
          </button>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <div className="a-empty">
          <p className="a-b">No games in this view.</p>
          <p className="a-m">Reset the filter or add a game.</p>
          <button type="button" className="a-btn pri" onClick={() => setFilter("all")}>
            Show all games
          </button>
        </div>
      ) : (
        <div className="a-card">
          <table className="a-table a-stack">
            <thead>
              <tr>
                <th>Week</th>
                <th>Date & Time</th>
                <th>Opponent & Venue</th>
                <th>Source</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((game) => {
                const tonight = game.date === TODAY;
                return (
                  <tr key={game.id}>
                    <td data-label="Week">{game.week}</td>
                    <td data-label="Date & Time">{gameWhen(game)}</td>
                    <td data-label="Opponent & Venue">
                      <span className="a-b">{opponentLabel(game)}</span>{" "}
                      {tonight ? <span className="a-pill gold">Tonight</span> : null}{" "}
                      <span className="a-pill grey">{game.home ? "Home" : "Away"}</span>
                      {game.theme ? <span className="a-pill gold">{game.theme}</span> : null}
                      <div className="a-m">{game.venue}{game.result ? ` · ${game.result}` : ""}</div>
                    </td>
                    <td data-label="Source">{sourceLabel(game.source)}</td>
                    <td data-label="Status">
                      <span className={`a-chip ${game.status === "confirmed" ? "ok" : "wait"}`}>{game.status === "confirmed" ? "Confirmed" : "Needs review"}</span>
                    </td>
                    <td className="a-end" data-label="Actions">
                      <span className="a-acts">
                        {canEdit && game.status === "needs_review" ? (
                          <button
                            type="button"
                            className="a-btn sm pri"
                            onClick={() => {
                              dispatch({ type: "scheduleConfirm", id: game.id });
                              announce(`${game.week} ${opponentLabel(game)} confirmed.`);
                            }}
                          >
                            Confirm
                          </button>
                        ) : null}
                        {canEdit ? (
                          <>
                            <button type="button" id={`schedule-edit-${game.id}`} className="a-btn sm" onClick={() => openGame(game, `schedule-edit-${game.id}`)}>
                              Edit
                            </button>
                            <button type="button" className="a-btn sm danger" onClick={() => setRemoving(game)}>
                              Remove
                            </button>
                          </>
                        ) : (
                          <span className="a-m">View only</span>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing ? (
        <SideDrawer
          title={state.schedule.some((g) => g.id === editing.id) ? "Edit game" : "Add game"}
          onClose={requestCloseGame}
          footer={
            <>
              <button type="button" className="a-btn" onClick={requestCloseGame}>
                Cancel
              </button>
              <button type="button" className="a-btn pri" onClick={saveGame}>
                Save
              </button>
            </>
          }
        >
          <Field label="Week label" error={errors.week}>
            <input value={editing.week} onChange={(e) => setEditing({ ...editing, week: e.target.value })} />
          </Field>
          <Field label="Date" error={errors.date}>
            <input type="date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
          </Field>
          <Field label="Kickoff time" error={errors.time}>
            <input value={editing.time} onChange={(e) => setEditing({ ...editing, time: e.target.value })} />
          </Field>
          <Field label="Opponent name" error={errors.opponent}>
            <input value={editing.opponent} onChange={(e) => setEditing({ ...editing, opponent: e.target.value })} />
          </Field>
          <div className="a-seg-light" role="group" aria-label="Home or away">
            <button type="button" className={editing.home ? "on" : ""} aria-pressed={editing.home} onClick={() => setEditing({ ...editing, home: true })}>
              Home
            </button>
            <button type="button" className={!editing.home ? "on" : ""} aria-pressed={!editing.home} onClick={() => setEditing({ ...editing, home: false })}>
              Away
            </button>
          </div>
          <Field label="Venue" error={errors.venue}>
            <input value={editing.venue} onChange={(e) => setEditing({ ...editing, venue: e.target.value })} />
          </Field>
          <Field label="Special night / notes">
            <input value={editing.theme} onChange={(e) => setEditing({ ...editing, theme: e.target.value })} />
          </Field>
          <Field label="Result / score (optional)">
            <input value={editing.result} onChange={(e) => setEditing({ ...editing, result: e.target.value })} placeholder="Optional" />
          </Field>
          <Field label="Status">
            <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as GameStatus, source: e.target.value === "needs_review" ? "public" : editing.source })}>
              <option value="confirmed">Confirmed</option>
              <option value="needs_review">Needs review</option>
            </select>
          </Field>
          <p className="a-m">Demo date: {longDate(TODAY)}. Confirmed games appear on the fan program.</p>
        </SideDrawer>
      ) : null}

      {leaveOpen && editing ? (
        <ConfirmDialog
          title="Save changes to this game?"
          body="You changed this game. If you leave now, those changes are lost."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          saveLabel="Save changes"
          danger
          onCancel={() => setLeaveOpen(false)}
          onConfirm={closeGame}
          onSave={() => {
            setLeaveOpen(false);
            saveGame();
          }}
        />
      ) : null}

      {removing ? (
        <ConfirmDialog
          title={`Remove ${removing.week} ${opponentLabel(removing)} from the schedule?`}
          body="You can undo this right after."
          confirmLabel="Remove game"
          danger
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            const before = state;
            dispatch({ type: "scheduleRemove", id: removing.id });
            announce(`Removed ${removing.week} ${opponentLabel(removing)}. You can undo this right after.`, before);
            setRemoving(null);
          }}
        />
      ) : null}
    </>
  );
}
