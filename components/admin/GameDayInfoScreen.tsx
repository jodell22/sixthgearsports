"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { canEditGameDayInfo } from "@/lib/admin-demo";
import type { InfoCard } from "@/lib/game-day";
import { useAdmin } from "./AdminProvider";

function infoEqual(a: InfoCard[], b: InfoCard[]) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function GameDayInfoScreen() {
  const { state, dispatch, announce, resetSeq, setLeaveGuard } = useAdmin();
  const canEdit = canEditGameDayInfo(state.role);
  const [draft, setDraft] = useState<InfoCard[]>(state.gameDayInfo);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const saveRef = useRef<() => boolean>(() => false);
  const dirty = canEdit && !infoEqual(draft, state.gameDayInfo);

  useEffect(() => {
    setDraft(state.gameDayInfo);
    setErrors({});
  }, [state.gameDayInfo, resetSeq]);

  function update(cardId: string, fieldId: string, patch: { value?: string; show?: boolean }) {
    setDraft((cards) =>
      cards.map((card) =>
        card.id !== cardId ? card : { ...card, fields: card.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)) },
      ),
    );
  }

  function save() {
    const next: Record<string, string> = {};
    for (const card of draft) {
      for (const field of card.fields) {
        if (field.show && !field.value.trim()) next[field.id] = "Enter this detail, or switch this section to Hidden.";
      }
    }
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById(`info-${first}`)?.focus();
      return false;
    }
    dispatch({ type: "gameDayInfoSave", info: draft });
    announce("Game Day Info saved to the fan program.");
    return true;
  }
  saveRef.current = save;

  useEffect(() => {
    if (!dirty) {
      setLeaveGuard(null);
      return;
    }
    setLeaveGuard({
      title: "Save changes to Game Day Info?",
      body: "You changed Game Day Info. If you leave now, those changes are lost.",
      save: () => saveRef.current(),
      discard: () => setDraft(state.gameDayInfo),
      saveLabel: "Save changes",
      discardLabel: "Discard",
    });
  }, [dirty, setLeaveGuard, state.gameDayInfo]);

  useEffect(() => () => setLeaveGuard(null), [setLeaveGuard]);

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Game Day</p>
          <h1>Game Day Info</h1>
          <p className="a-sub">Stadium logistics, policies, and links published directly to the fan program.</p>
        </div>
        <div className="a-head-acts">
          {canEdit ? (
            <button type="button" className="a-btn pri" onClick={save}>
              Save changes
            </button>
          ) : null}
          <Link className="a-text-link" href="/demo#info">
            Preview in fan program ↗
          </Link>
        </div>
      </div>
      {!canEdit ? <p className="a-note">Viewing as Cheer — switch to School or Booster club to edit Game Day Info.</p> : null}
      <div className="a-info-grid">
        {draft.map((card) => (
          <section key={card.id} className="a-card a-panel a-info-card">
            <h2>{card.title}</h2>
            {card.fields.map((field) => (
              <div key={field.id} className={`a-info-field${errors[field.id] ? " bad" : ""}${field.show ? "" : " is-hidden"}`}>
                <div className="a-ph">
                  <label htmlFor={`info-${field.id}`}>{field.label}</label>
                  <button
                    type="button"
                    className={`a-show-switch${field.show ? " on" : ""}`}
                    role="switch"
                    aria-checked={field.show}
                    aria-label={`${field.label}: ${field.show ? "Shown" : "Hidden"} in the fan program`}
                    disabled={!canEdit}
                    onClick={() => update(card.id, field.id, { show: !field.show })}
                  >
                    <EyeIcon hidden={!field.show} />
                    {field.show ? "Shown" : "Hidden"}
                  </button>
                </div>
                {!field.show ? <span className="a-hidden-tag">Hidden from fan program</span> : null}
                <textarea
                  id={`info-${field.id}`}
                  rows={2}
                  value={field.value}
                  disabled={!canEdit}
                  aria-invalid={errors[field.id] ? true : undefined}
                  onChange={(e) => update(card.id, field.id, { value: e.target.value })}
                />
                {errors[field.id] ? (
                  <span className="a-field-err" role="alert">
                    {errors[field.id]}
                  </span>
                ) : null}
              </div>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg className="a-eye" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="2.6" fill="currentColor" />
      {hidden ? <path d="M4 20 20 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /> : null}
    </svg>
  );
}
