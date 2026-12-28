"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  canEditSponsorTiers,
  DEFAULT_SPONSOR_TIERS,
  goldCount,
  goldCountLine,
  isGoldCap,
  isPositiveWholeDollars,
  ROLES,
  TIER_DESCRIPTION_MAX,
  TIERS,
  type SponsorTiersState,
  type TierId,
} from "@/lib/admin-demo";
import { useAdmin } from "./AdminProvider";
import { ConfirmDialog } from "./AdminDialogs";

type Draft = {
  prices: { gold: string; silver: string; bronze: string };
  goldCap: string;
  descriptions: { gold: string; silver: string; bronze: string };
};

function toDraft(tiers: SponsorTiersState): Draft {
  return {
    prices: { gold: String(tiers.prices.gold), silver: String(tiers.prices.silver), bronze: String(tiers.prices.bronze) },
    goldCap: String(tiers.goldCap),
    descriptions: { ...tiers.descriptions },
  };
}

function parsePrice(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^[0-9]+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return isPositiveWholeDollars(n) ? n : null;
}

function draftsEqual(a: Draft, b: Draft): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function SponsorTiersScreen() {
  const { state, dispatch, announce, setLeaveGuard } = useAdmin();
  const canEdit = canEditSponsorTiers(state.role);
  const roleLabel = ROLES.find((r) => r.id === state.role)?.label ?? "";
  const saved = state.sponsorTiers ?? DEFAULT_SPONSOR_TIERS;
  const [draft, setDraft] = useState<Draft>(() => toDraft(saved));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmLeave, setConfirmLeave] = useState(false);
  const saveRef = useRef<() => boolean>(() => false);
  const dirty = !draftsEqual(draft, toDraft(saved));
  const currentGolds = goldCount(state);

  useEffect(() => {
    setDraft(toDraft(saved));
    setErrors({});
  }, [saved.prices.gold, saved.prices.silver, saved.prices.bronze, saved.goldCap, saved.descriptions.gold, saved.descriptions.silver, saved.descriptions.bronze]);

  const liveState = useMemo(() => {
    const cap = Number(draft.goldCap);
    return { ...state, sponsorTiers: { ...saved, goldCap: isGoldCap(cap) ? cap : saved.goldCap } };
  }, [draft.goldCap, saved, state]);

  function validate(next = draft): Record<string, string> {
    const out: Record<string, string> = {};
    for (const tier of Object.keys(TIERS) as TierId[]) {
      if (parsePrice(next.prices[tier]) === null) out[`price-${tier}`] = "Enter a price in whole dollars, like 800.";
      if (next.descriptions[tier].length > TIER_DESCRIPTION_MAX) out[`desc-${tier}`] = "Keep the description under 60 characters.";
    }
    const cap = Number(next.goldCap);
    if (!isGoldCap(cap) || !/^[0-9]+$/.test(next.goldCap.trim())) out.goldCap = "Choose a number from 1 to 6.";
    else if (cap < currentGolds) {
      out.goldCap = `You already have ${currentGolds} Gold sponsors this season. Move one to another tier before lowering the limit to ${cap}.`;
    }
    return out;
  }

  function save() {
    if (!canEdit) return false;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = nextErrors["price-gold"]
        ? "tier-price-gold"
        : nextErrors.goldCap
          ? "tier-gold-cap"
          : nextErrors["desc-gold"]
            ? "tier-desc-gold"
            : nextErrors["price-silver"]
              ? "tier-price-silver"
              : nextErrors["desc-silver"]
                ? "tier-desc-silver"
                : nextErrors["price-bronze"]
                  ? "tier-price-bronze"
                  : "tier-desc-bronze";
      document.getElementById(first)?.focus();
      return false;
    }
    const sponsorTiers: SponsorTiersState = {
      prices: {
        gold: parsePrice(draft.prices.gold) ?? saved.prices.gold,
        silver: parsePrice(draft.prices.silver) ?? saved.prices.silver,
        bronze: parsePrice(draft.prices.bronze) ?? saved.prices.bronze,
      },
      goldCap: Number(draft.goldCap),
      descriptions: {
        gold: draft.descriptions.gold.trim(),
        silver: draft.descriptions.silver.trim(),
        bronze: draft.descriptions.bronze.trim(),
      },
    };
    dispatch({ type: "sponsorTiersSave", sponsorTiers });
    announce("Sponsor tiers saved. Prices show to businesses and feed Payouts.");
    return true;
  }
  saveRef.current = save;

  function cancel() {
    if (dirty) setConfirmLeave(true);
    else setDraft(toDraft(saved));
  }

  useEffect(() => {
    if (!dirty || !canEdit) {
      setLeaveGuard(null);
      return;
    }
    setLeaveGuard({
      title: "Save changes to Sponsor tiers?",
      body: "Unsaved price, cap, and description edits will be lost.",
      save: () => saveRef.current(),
      discard: () => setDraft(toDraft(saved)),
    });
  }, [canEdit, dirty, saved, setLeaveGuard]);

  useEffect(() => () => setLeaveGuard(null), [setLeaveGuard]);

  function blurField(key: string) {
    const next = validate();
    setErrors((cur) => ({ ...cur, [key]: next[key] ?? "" }));
  }

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Settings</p>
          <h1>Sponsor tiers</h1>
          <p className="a-sub">Set what each tier costs and how many Gold sponsors a season can have. Prices show to businesses and feed Payouts.</p>
        </div>
      </div>

      {!canEdit ? <p className="a-note">Only school staff can change sponsor tiers.</p> : null}

      <section className="a-card a-panel tier-settings">
        {(Object.keys(TIERS) as TierId[]).map((tier) => (
          <div key={tier} className="tier-settings-row">
            <h2>{TIERS[tier].label}</h2>
            <label className={errors[`price-${tier}`] ? "bad" : ""}>
              Price per season
              <span className="tier-price-field">
                <span aria-hidden="true">$</span>
                <input
                  id={`tier-price-${tier}`}
                  inputMode="numeric"
                  value={draft.prices[tier]}
                  disabled={!canEdit}
                  aria-invalid={Boolean(errors[`price-${tier}`])}
                  aria-describedby={errors[`price-${tier}`] ? `tier-price-${tier}-err` : undefined}
                  onChange={(e) => setDraft((cur) => ({ ...cur, prices: { ...cur.prices, [tier]: e.target.value } }))}
                  onBlur={() => blurField(`price-${tier}`)}
                />
              </span>
              {errors[`price-${tier}`] ? (
                <span className="a-field-err" id={`tier-price-${tier}-err`} role="alert">
                  {errors[`price-${tier}`]}
                </span>
              ) : null}
            </label>
            <label className={errors[`desc-${tier}`] ? "bad" : ""}>
              Description (optional)
              <input
                id={`tier-desc-${tier}`}
                value={draft.descriptions[tier]}
                disabled={!canEdit}
                aria-invalid={Boolean(errors[`desc-${tier}`])}
                aria-describedby={errors[`desc-${tier}`] ? `tier-desc-${tier}-err` : undefined}
                onChange={(e) => setDraft((cur) => ({ ...cur, descriptions: { ...cur.descriptions, [tier]: e.target.value } }))}
                onBlur={() => blurField(`desc-${tier}`)}
              />
              {errors[`desc-${tier}`] ? (
                <span className="a-field-err" id={`tier-desc-${tier}-err`} role="alert">
                  {errors[`desc-${tier}`]}
                </span>
              ) : null}
            </label>
            {tier === "gold" ? (
              <label className={errors.goldCap ? "bad" : ""}>
                Gold sponsors per season
                <input
                  id="tier-gold-cap"
                  inputMode="numeric"
                  value={draft.goldCap}
                  disabled={!canEdit}
                  aria-invalid={Boolean(errors.goldCap)}
                  aria-describedby={errors.goldCap ? "tier-gold-cap-err tier-gold-count" : "tier-gold-count"}
                  onChange={(e) => setDraft((cur) => ({ ...cur, goldCap: e.target.value }))}
                  onBlur={() => blurField("goldCap")}
                />
                <span className="a-m" id="tier-gold-count">
                  {goldCountLine(liveState)}
                </span>
                {errors.goldCap ? (
                  <span className="a-field-err" id="tier-gold-cap-err" role="alert">
                    {errors.goldCap}
                  </span>
                ) : null}
              </label>
            ) : null}
          </div>
        ))}
        {canEdit ? (
          <div className="tier-save-bar">
            <button type="button" className="a-btn" onClick={cancel}>
              Cancel
            </button>
            <button type="button" className="a-btn pri" onClick={save}>
              Save changes
            </button>
          </div>
        ) : (
          <p className="a-m">Viewing as {roleLabel}.</p>
        )}
      </section>

      {confirmLeave ? (
        <ConfirmDialog
          title="Save changes to Sponsor tiers?"
          body="Unsaved price, cap, and description edits will be lost."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          saveLabel="Save"
          danger
          onCancel={() => setConfirmLeave(false)}
          onConfirm={() => {
            setConfirmLeave(false);
            setDraft(toDraft(saved));
          }}
          onSave={() => {
            if (save()) setConfirmLeave(false);
          }}
        />
      ) : null}
    </>
  );
}
