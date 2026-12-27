"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { canEditGameDayInfo } from "@/lib/admin-demo";
import type { InfoCard } from "@/lib/game-day";
import { useAdmin } from "./AdminProvider";

export function GameDayInfoScreen() {
  const { state, dispatch, announce, resetSeq } = useAdmin();
  const canEdit = canEditGameDayInfo(state.role);
  const [draft, setDraft] = useState<InfoCard[]>(state.gameDayInfo);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
        if (field.show && !field.value.trim()) next[field.id] = "Enter this detail, or turn off Show in program.";
      }
    }
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById(`info-${first}`)?.focus();
      return;
    }
    dispatch({ type: "gameDayInfoSave", info: draft });
    announce("Game Day Info saved to the fan program.");
  }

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
          <section key={card.id} className="a-card a-panel">
            <h2>{card.title}</h2>
            {card.fields.map((field) => (
              <div key={field.id} className={`a-info-field${errors[field.id] ? " bad" : ""}`}>
                <div className="a-ph">
                  <label htmlFor={`info-${field.id}`}>{field.label}</label>
                  <button
                    type="button"
                    className={`a-switch${field.show ? " on" : ""}`}
                    aria-pressed={field.show}
                    disabled={!canEdit}
                    onClick={() => update(card.id, field.id, { show: !field.show })}
                  >
                    {field.show ? "Visible" : "Hidden"}
                  </button>
                </div>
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
