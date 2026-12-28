"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { canEditBranding, ROLES } from "@/lib/admin-demo";
import {
  ACCENT_PRESETS,
  brandingEquals,
  brandTokens,
  contrastRatio,
  DEFAULT_BRANDING,
  logoSrc,
  normalizeHex,
  PRIMARY_PRESETS,
  sanitizeSvg,
  adminHeaderName,
  cardTeamName,
  isSafeLogoDataUrl,
  rasterizeLogo,
  type BrandingState,
} from "@/lib/branding";
import { useAdmin } from "./AdminProvider";
import { ConfirmDialog } from "./AdminDialogs";
import { SchoolLogo, LogoWatermark } from "@/components/demo/SchoolLogo";

export function BrandingScreen() {
  const { state, dispatch, announce, setLeaveGuard } = useAdmin();
  const canEdit = canEditBranding(state.role);
  const roleLabel = ROLES.find((r) => r.id === state.role)?.label ?? "";
  const [draft, setDraft] = useState<BrandingState>(state.branding);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [logoError, setLogoError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const saveRef = useRef<() => boolean>(() => false);
  const tokens = brandTokens(draft.primary, draft.accent);
  const dirty = !brandingEquals(draft, state.branding);

  useEffect(() => {
    setDraft(state.branding);
  }, [state.branding]);

  const shown = useMemo(
    () => ({
      card: cardTeamName(draft),
      admin: adminHeaderName(draft),
      fan: draft.schoolName.trim() || "School",
    }),
    [draft],
  );

  function patch(next: Partial<BrandingState>) {
    setDraft((cur) => ({ ...cur, ...next }));
  }

  function validate(): Record<string, string> {
    const next: Record<string, string> = {};
    const school = draft.schoolName.trim();
    const mascot = draft.mascot.trim();
    if (school.length < 2 || school.length > 40) next.schoolName = "Enter the school name.";
    if (mascot.length < 2 || mascot.length > 30) next.mascot = "Enter the mascot or team name.";
    if (!normalizeHex(draft.primary)) next.primary = "Enter a color like #1B3653.";
    if (!normalizeHex(draft.accent)) next.accent = "Enter a color like #1B3653.";
    if (!tokens.canSave) next.contrast = tokens.summary;
    return next;
  }

  function save() {
    if (!canEdit) return false;
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      const first = next.schoolName ? "brand-school" : next.mascot ? "brand-mascot" : next.primary ? "brand-primary" : "brand-accent";
      document.getElementById(first)?.focus();
      return false;
    }
    const branding: BrandingState = {
      ...draft,
      schoolName: draft.schoolName.trim(),
      mascot: draft.mascot.trim(),
      primary: normalizeHex(draft.primary) ?? draft.primary,
      accent: normalizeHex(draft.accent) ?? draft.accent,
    };
    dispatch({ type: "brandingSave", branding });
    announce("Branding saved. The admin, fan program and player cards are updated.");
    return true;
  }
  saveRef.current = save;

  function cancel() {
    if (dirty) setConfirmLeave(true);
    else setDraft(state.branding);
  }

  async function loadLogo(file: File) {
    setLogoError("");
    if (file.size > 2 * 1024 * 1024) {
      setLogoError("That logo is over 2 MB. Choose a smaller file.");
      return;
    }
    const kind = await sniffLogo(file);
    if (!kind) {
      setLogoError("Please choose a PNG, SVG, or JPG logo.");
      return;
    }
    try {
      const source = kind === "svg" ? await svgSource(file) : await readFileDataUrl(file);
      if (!source) {
        setLogoError("Please choose a PNG, SVG, or JPG logo.");
        return;
      }
      const logoDataUrl = await rasterizeLogo(source);
      if (!logoDataUrl || !isSafeLogoDataUrl(logoDataUrl)) {
        setLogoError("Please choose a PNG, SVG, or JPG logo.");
        return;
      }
      patch({ logoDataUrl, logoFileName: file.name });
    } catch {
      setLogoError("Please choose a PNG, SVG, or JPG logo.");
    }
  }

  const previewBrand = { ...draft, primary: normalizeHex(draft.primary) ?? state.branding.primary, accent: normalizeHex(draft.accent) ?? state.branding.accent };
  const previewTokens = brandTokens(previewBrand.primary, previewBrand.accent);

  useEffect(() => {
    if (!dirty || !canEdit) {
      setLeaveGuard(null);
      return;
    }
    setLeaveGuard({
      title: `Save changes to ${adminHeaderName(draft)} branding?`,
      body: "Unsaved logo, name, and color edits will be lost.",
      save: () => saveRef.current(),
      discard: () => setDraft(state.branding),
    });
  }, [canEdit, dirty, draft.schoolName, draft.mascot, setLeaveGuard, state.branding]);

  useEffect(() => () => setLeaveGuard(null), [setLeaveGuard]);

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Settings</p>
          <h1>School branding</h1>
          <p className="a-sub">Upload your school logo and set your colors. The admin, the fan program and player cards update together.</p>
        </div>
        <Link className="a-text-link" href="/demo">
          Preview in fan program ↗
        </Link>
      </div>

      {!canEdit ? <p className="a-note">Viewing as {roleLabel} — switch to School to change branding.</p> : null}

      <div className="brand-layout">
        <div className="brand-form">
          <section className="a-card a-panel">
            <h2>School identity</h2>
            <div className="brand-grid2">
              <label className={errors.schoolName ? "bad" : ""}>
                School name
                <input id="brand-school" value={draft.schoolName} disabled={!canEdit} aria-invalid={errors.schoolName ? true : undefined} onChange={(e) => patch({ schoolName: e.target.value })} />
                {errors.schoolName ? (
                  <span className="a-field-err" role="alert">
                    {errors.schoolName}
                  </span>
                ) : null}
              </label>
              <label className={errors.mascot ? "bad" : ""}>
                Mascot / team name
                <input id="brand-mascot" value={draft.mascot} disabled={!canEdit} aria-invalid={errors.mascot ? true : undefined} onChange={(e) => patch({ mascot: e.target.value })} />
                {errors.mascot ? (
                  <span className="a-field-err" role="alert">
                    {errors.mascot}
                  </span>
                ) : null}
              </label>
            </div>
            <p className="brand-shown">
              Shown as <b>{shown.card}</b> on player cards · <b>{shown.admin}</b> in the admin header · <b>{shown.fan}</b> in the fan program
            </p>
          </section>

          <section className="a-card a-panel">
            <h2>School logo</h2>
            <div className="brand-logo-row">
              <div className="brand-logo-prev">
                <div className="brand-logo-box">
                  <SchoolLogo branding={previewBrand} className="brand-logo-img" />
                  <span className="brand-safe" aria-hidden="true" />
                </div>
                <div className="brand-fit" role="group" aria-label="Logo fit">
                  <button type="button" className={draft.logoFit === "fit" ? "on" : ""} disabled={!canEdit} onClick={() => patch({ logoFit: "fit" })}>
                    Fit
                  </button>
                  <button type="button" className={draft.logoFit === "fill" ? "on" : ""} disabled={!canEdit} onClick={() => patch({ logoFit: "fill" })}>
                    Fill
                  </button>
                </div>
              </div>
              <div className="brand-logo-side">
                <p className="brand-drop">{draft.logoFileName || "No logo uploaded"} {logoSrc(draft) ? "· preview on a checkerboard" : "· initials shield"}</p>
                {canEdit ? (
                  <div className="a-acts">
                    <button type="button" className="a-btn" onClick={() => fileRef.current?.click()}>
                      {logoSrc(draft) ? "Replace logo" : "Upload logo"}
                    </button>
                    {draft.logoDataUrl !== "" ? (
                      <button type="button" className="a-btn danger" onClick={() => setConfirmRemove(true)}>
                        Remove logo
                      </button>
                    ) : null}
                  </div>
                ) : null}
                <p className="a-m">PNG, SVG or JPG · up to 2 MB. A transparent PNG or SVG looks best. Keep the logo inside the dashed square so nothing gets cut off.</p>
                {logoError ? (
                  <p className="a-field-err" role="alert">
                    {logoError}
                  </p>
                ) : null}
                <div className="brand-sizes">
                  <div>
                    <span className="brand-size header">
                      <SchoolLogo branding={previewBrand} />
                    </span>
                    Header
                  </div>
                  <div>
                    <span className="brand-size small">
                      <SchoolLogo branding={previewBrand} />
                    </span>
                    Small
                  </div>
                  <p className="a-m">Checked at header size and small size. If no logo is uploaded, the school’s initials show in a shield.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="a-card a-panel">
            <h2>School colors</h2>
            <div className="brand-grid2">
              <ColorField
                id="brand-primary"
                label="Primary color"
                hint="headers and bands"
                value={draft.primary}
                disabled={!canEdit}
                error={errors.primary}
                presets={PRIMARY_PRESETS}
                onChange={(primary) => patch({ primary })}
              />
              <ColorField
                id="brand-accent"
                label="Accent color"
                hint="buttons, rings, trim"
                value={draft.accent}
                disabled={!canEdit}
                error={errors.accent}
                presets={ACCENT_PRESETS}
                onChange={(accent) => patch({ accent })}
              />
            </div>
            <div className="brand-contrast">
              <div className="brand-contrast-h">
                <span>Contrast check</span>
                <span className={tokens.canSave ? "ok" : "bad"}>{tokens.summary}</span>
              </div>
              {tokens.rows.map((row) => (
                <div key={row.id} className="brand-crow">
                  <span
                    className="brand-demo"
                    style={{
                      background: row.id === "button" ? previewTokens.button : row.id === "rings" ? "#fff" : previewTokens.primary,
                      color: row.id === "button" ? previewTokens.onButton : row.id === "labels" ? previewTokens.labelOnPrimary : row.id === "rings" ? (contrastRatio(previewTokens.primary, "#FFFFFF") >= 4.5 ? previewTokens.primary : previewTokens.primaryInk) : previewTokens.onPrimary,
                      borderColor: row.id === "rings" ? previewTokens.accent : undefined,
                      boxShadow: row.id === "rings" && (previewTokens.ringsNeedEdge || contrastRatio(previewTokens.primary, "#FFFFFF") < 4.5) ? `0 0 0 1.5px ${previewTokens.primaryInk}` : undefined,
                    }}
                  >
                    {row.id === "button" ? "Save" : row.id === "rings" ? "◯" : "Aa"}
                  </span>
                  <span>
                    {row.title}
                    <small>{row.detail}</small>
                  </span>
                  <span className={row.ok ? "ok" : "bad"}>{row.result}</span>
                </div>
              ))}
            </div>
            <div className="brand-save-row">
              {canEdit ? (
                <button type="button" className="a-btn quiet" onClick={() => setConfirmReset(true)}>
                  Reset to defaults
                </button>
              ) : null}
              <p className="a-m">Saved in this browser for the demo · Reset demo restores Riverside navy and gold</p>
              {canEdit ? (
                <div className="a-acts brand-desk-acts">
                  <button type="button" className="a-btn" onClick={cancel}>
                    Cancel
                  </button>
                  <button type="button" className="a-btn pri" onClick={save} disabled={!tokens.canSave}>
                    Save branding
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        <aside className="a-card a-panel brand-preview">
          <button type="button" className="brand-preview-toggle" aria-expanded={previewOpen} aria-controls="brand-live-preview" onClick={() => setPreviewOpen((v) => !v)}>
            <span>
              Live preview
              <small>Updates as you change the logo or colors</small>
            </span>
            <span aria-hidden="true">{previewOpen ? "⌃" : "⌄"}</span>
          </button>
          <div id="brand-live-preview" hidden={!previewOpen} className="brand-preview-body" style={{ ["--brand-primary" as string]: previewTokens.primary, ["--brand-accent" as string]: previewTokens.accent, ["--on-primary" as string]: previewTokens.onPrimary, ["--on-accent" as string]: previewTokens.onAccent, ["--brand-button" as string]: previewTokens.button, ["--on-brand-button" as string]: previewTokens.onButton, ["--brand-label" as string]: previewTokens.labelOnPrimary, ["--brand-ring-edge" as string]: previewTokens.ringEdge, ["--brand-primary-ink" as string]: previewTokens.primaryInk, ["--brand-accent-ink" as string]: previewTokens.accentInk, ["--brand-accent-on-light" as string]: previewTokens.accentOnLight, ["--brand-tint" as string]: previewTokens.tint, ["--brand-tint-2" as string]: previewTokens.tint2, ["--brand-line" as string]: previewTokens.line, ["--brand-edge-strong" as string]: previewTokens.edgeStrong, ["--brand-hero-muted" as string]: previewTokens.heroMuted }}>
            <p className="pc-lbl">Admin header</p>
            <div className="pv-admin">
              <span className="pv-word">Sixth Gear Sports</span>
              <span>Admin</span>
              <span className="pv-school">
                <SchoolLogo branding={previewBrand} />
                {adminHeaderName(previewBrand)} · Fall 2026
              </span>
            </div>
            <p className="pc-lbl">Fan program header</p>
            <div className="pv-fanhead">
              <p className="pv-gold">Sample program · demo only</p>
              <div>
                <SchoolLogo branding={previewBrand} />
                <div>
                  <small>{previewBrand.schoolName}</small>
                  <strong>Game program</strong>
                </div>
                <em>Varsity football</em>
              </div>
            </div>
            <p className="pc-lbl">Player card with logo watermark</p>
            <div className="pv-card">
              <div className="pv-card-h">
                <SchoolLogo branding={previewBrand} />
                <div>
                  <small>Player card</small>
                  <strong>{cardTeamName(previewBrand)}</strong>
                </div>
                <span>Fall 2026</span>
              </div>
              <div className="pv-card-b">
                <LogoWatermark branding={previewBrand} className="pc-wm" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/demo/players/casey-nguyen.webp" alt="" />
                <div>
                  <span>Casey</span>
                  <span>Nguyen</span>
                  <span>21 · RB</span>
                  <span>Junior</span>
                </div>
              </div>
            </div>
            <p className="a-m">Previews update as you change the logo or colors. Nothing changes on the live demo until you select Save branding.</p>
          </div>
        </aside>
      </div>

      {canEdit ? (
        <div className="brand-sticky">
          <span>{dirty ? "● Unsaved changes" : ""}</span>
          <div className="a-acts">
            <button type="button" className="a-btn" onClick={cancel}>
              Cancel
            </button>
            <button type="button" className="a-btn pri" onClick={save} disabled={!tokens.canSave}>
              Save branding
            </button>
          </div>
        </div>
      ) : null}

      <input
        ref={fileRef}
        className="a-vh"
        type="file"
        accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void loadLogo(file);
          e.target.value = "";
        }}
      />

      {confirmRemove ? (
        <ConfirmDialog
          title={`Remove the ${adminHeaderName(draft)} logo?`}
          body="The school’s initials will show in a shield instead."
          confirmLabel="Remove logo"
          danger
          onCancel={() => setConfirmRemove(false)}
          onConfirm={() => {
            setConfirmRemove(false);
            patch({ logoDataUrl: "", logoFileName: "" });
          }}
        />
      ) : null}
      {confirmReset ? (
        <ConfirmDialog
          title="Reset school branding?"
          body="This restores Riverside High, Hawks, the Riverside crest, navy #1B3653 and gold #C4A25A."
          confirmLabel="Reset to defaults"
          danger
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            setConfirmReset(false);
            dispatch({ type: "brandingReset" });
            setDraft({ ...DEFAULT_BRANDING });
            announce("School branding restored to Riverside navy and gold.");
          }}
        />
      ) : null}
      {confirmLeave ? (
        <ConfirmDialog
          title={`Save changes to ${adminHeaderName(draft)} branding?`}
          body="Unsaved logo, name, and color edits will be lost."
          cancelLabel="Keep editing"
          confirmLabel="Discard changes"
          saveLabel="Save"
          danger
          onCancel={() => setConfirmLeave(false)}
          onConfirm={() => {
            setConfirmLeave(false);
            setDraft(state.branding);
          }}
          onSave={() => {
            if (save()) setConfirmLeave(false);
          }}
        />
      ) : null}
    </>
  );
}

async function sniffLogo(file: File): Promise<"png" | "jpeg" | "svg" | null> {
  const bytes = new Uint8Array(await file.slice(0, 256).arrayBuffer());
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  const head = new TextDecoder().decode(bytes).replace(/^\uFEFF/, "").trimStart();
  if (head.startsWith("<svg") || head.startsWith("<?xml") || head.startsWith("<!DOCTYPE svg")) {
    const text = await file.text();
    return /<svg[\s>]/i.test(text) ? "svg" : null;
  }
  return null;
}

function readFileDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("read")));
    reader.onerror = () => reject(reader.error ?? new Error("read"));
    reader.readAsDataURL(file);
  });
}

async function svgSource(file: File): Promise<string | null> {
  const clean = sanitizeSvg(await file.text());
  if (!clean) return null;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clean)}`;
}

function ColorField({
  id,
  label,
  hint,
  value,
  disabled,
  error,
  presets,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  disabled: boolean;
  error?: string;
  presets: readonly { name: string; hex: string }[];
  onChange: (hex: string) => void;
}) {
  const normalized = normalizeHex(value) ?? "#1B3653";
  return (
    <label className={error ? "bad" : ""}>
      {label} <span className="opt">· {hint}</span>
      <span className="brand-color">
        <input type="color" value={normalized} disabled={disabled} aria-label={`${label} picker`} onChange={(e) => onChange(e.target.value.toUpperCase())} />
        <input
          id={id}
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => {
            const next = normalizeHex(value);
            if (next && next !== value) onChange(next);
          }}
        />
      </span>
      <span className="brand-presets">
        Presets
        {presets.map((p) => (
          <button key={p.hex} type="button" disabled={disabled} aria-label={`${label} preset ${p.name}${normalizeHex(value) === p.hex ? ", selected" : ""}`} className={normalizeHex(value) === p.hex ? "sel" : ""} onClick={() => onChange(p.hex)}>
            <i style={{ background: p.hex }} />
          </button>
        ))}
      </span>
      {error ? (
        <span className="a-field-err" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}
