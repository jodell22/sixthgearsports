"use client";

import { useEffect, useRef, useState } from "react";
import {
  approvedGoldCount,
  canEditSponsorTiers,
  goldCountLine,
  overCapGoldSponsors,
  isGoldCap,
  isPositiveWholeDollars,
  money,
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
  if (!/^[0-9]+$/.test(raw.trim())) return null;
  const n = Number(raw.trim());
  return isPositiveWholeDollars(n) ? n : null;
}

export function TiersScreen() {
  const { state, dispatch, announce, setLeaveGuard } = useAdmin();
  const canEdit = canEditSponsorTiers(state.role);
  const roleLabel = ROLES.find((r) => r.id === state.role)?.label ?? "";
  const [draft, setDraft] = useState<Draft>(() => toDraft(state.sponsorTiers));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmLeave, setConfirmLeave] = useState(false);
  const saveRef = useRef<() => boolean>(() => false);
  const goldCount = approvedGoldCount(state);
  const overCapGolds = overCapGoldSponsors(state);

  useEffect(() => {
    setDraft(toDraft(state.sponsorTiers));
    setErrors({});
  }, [state.sponsorTiers]);

  const dirty =
    draft.prices.gold !== String(state.sponsorTiers.prices.gold) ||
    draft.prices.silver !== String(state.sponsorTiers.prices.silver) ||
    draft.prices.bronze !== String(state.sponsorTiers.prices.bronze) ||
    draft.goldCap !== String(state.sponsorTiers.goldCap) ||
    draft.descriptions.gold !== state.sponsorTiers.descriptions.gold ||
    draft.descriptions.silver !== state.sponsorTiers.descriptions.silver ||
    draft.descriptions.bronze !== state.sponsorTiers.descriptions.bronze;

  function validate(next = draft): Record<string, string> {
    const out: Record<string, string> = {};
    (["gold", "silver", "bronze"] as TierId[]).forEach((tier) => {
      if (parsePrice(next.prices[tier]) === null) out[`price-${tier}`] = "Enter a price in whole dollars, like 800.";
      if (next.descriptions[tier].length > TIER_DESCRIPTION_MAX) out[`desc-${tier}`] = "Keep the description under 60 characters.";
    });
    const cap = Number(next.goldCap);
    if (!isGoldCap(cap)) out.goldCap = "Choose a number from 1 to 6.";
    else if (cap < goldCount) out.goldCap = `You already have ${goldCount} Gold sponsors this season. Move one to another tier before lowering the limit to ${cap}.`;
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
          : nextErrors["price-silver"]
            ? "tier-price-silver"
            : nextErrors["price-bronze"]
              ? "tier-price-bronze"
              : nextErrors["desc-gold"]
                ? "tier-desc-gold"
                : nextErrors["desc-silver"]
                  ? "tier-desc-silver"
                  : "tier-desc-bronze";
      window.setTimeout(() => {
        document.getElementById(first)?.focus();
      }, 0);
      return false;
    }
    const sponsorTiers: SponsorTiersState = {
      prices: {
        gold: parsePrice(draft.prices.gold)!,
        silver: parsePrice(draft.prices.silver)!,
        bronze: parsePrice(draft.prices.bronze)!,
      },
      goldCap: Number(draft.goldCap),
      descriptions: {
        gold: draft.descriptions.gold.trim(),
        silver: draft.descriptions.silver.trim(),
        bronze: draft.descriptions.bronze.trim(),
      },
    };
    dispatch({ type: "sponsorTiersSave", sponsorTiers });
    announce("Sponsor tiers saved. Prices show on the pitch page, the queue, and Payouts.");
    return true;
  }
  saveRef.current = save;

  function cancel() {
    if (dirty) setConfirmLeave(true);
    else setDraft(toDraft(state.sponsorTiers));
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
      discard: () => setDraft(toDraft(state.sponsorTiers)),
      saveLabel: "Save changes",
      discardLabel: "Discard",
    });
  }, [canEdit, dirty, setLeaveGuard, state.sponsorTiers]);

  useEffect(() => () => setLeaveGuard(null), [setLeaveGuard]);

  function blurField(key: string) {
    const next = validate();
    setErrors((cur) => {
      const copy = { ...cur };
      if (next[key]) copy[key] = next[key];
      else delete copy[key];
      return copy;
    });
  }

  const liveLine = goldCountLine({
    ...state,
    sponsorTiers: { ...state.sponsorTiers, goldCap: isGoldCap(Number(draft.goldCap)) ? Number(draft.goldCap) : state.sponsorTiers.goldCap },
  });

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Settings</p>
          <h1>Sponsor tiers</h1>
          <p className="a-sub">Set what each tier costs and how many Gold sponsors a season can have. Prices show to businesses and feed Payouts.</p>
        </div>
      </div>

      {!canEdit ? <p className="a-note">Only school staff can change sponsor tiers. Viewing as {roleLabel}.</p> : null}
      {overCapGolds.length > 0 ? (
        <p className="a-note a-over-cap" role="status">
          {overCapGolds.length} Gold {overCapGolds.length === 1 ? "sponsor is" : "sponsors are"} over the cap and {overCapGolds.length === 1 ? "stays" : "stay"} saved:{" "}
          {overCapGolds.map((item) => item.info.name).join(", ")}. The fan program shows the first {state.sponsorTiers.goldCap} Gold
          {state.sponsorTiers.goldCap === 1 ? "" : "s"} by signed date. Move an extra Gold to another tier, or raise the cap.
        </p>
      ) : null}

      <section className="a-card a-panel tiers-panel">
        {(Object.keys(TIERS) as TierId[]).map((tier) => (
          <div key={tier} className="tier-row">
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
              ) : (
                <span className="a-hint">Whole dollars, currently {money(state.sponsorTiers.prices[tier])}</span>
              )}
            </label>
            <label className={errors[`desc-${tier}`] ? "bad" : ""}>
              Description (optional)
              <input
                id={`tier-desc-${tier}`}
                value={draft.descriptions[tier]}
                disabled={!canEdit}
                maxLength={TIER_DESCRIPTION_MAX}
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
                  aria-describedby={errors.goldCap ? "tier-gold-cap-err" : "tier-gold-count"}
                  onChange={(e) => setDraft((cur) => ({ ...cur, goldCap: e.target.value }))}
                  onBlur={() => blurField("goldCap")}
                />
                <span className="a-hint" id="tier-gold-count">
                  {liveLine}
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
          <div className="brand-save-row">
            <button type="button" className="a-btn" onClick={cancel}>
              Cancel
            </button>
            <button type="button" className="a-btn pri" onClick={save}>
              Save changes
            </button>
          </div>
        ) : null}
      </section>

      {confirmLeave ? (
        <ConfirmDialog
          title="Save changes to Sponsor tiers?"
          body="Unsaved price, cap, and description edits will be lost."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          saveLabel="Save changes"
          danger
          onCancel={() => setConfirmLeave(false)}
          onConfirm={() => {
            setConfirmLeave(false);
            setDraft(toDraft(state.sponsorTiers));
            setErrors({});
          }}
          onSave={() => {
            if (save()) setConfirmLeave(false);
            else setConfirmLeave(false);
          }}
        />
      ) : null}
    </>
  );
}
