"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { playerInitials } from "@/lib/demo-data";
import { cardTeamName, type BrandingState } from "@/lib/branding";
import {
  CLASS_YEARS,
  POSITIONS,
  classLabel,
  displayPlayerName,
  fanExtraLine,
  normalizeJersey,
  parseHeight,
  playerHasPhoto,
  positionOption,
  type ClassYear,
  type PlayerStatus,
  type RosterPlayer,
} from "@/lib/game-day";
import { ConfirmDialog } from "./AdminDialogs";
import { useAdmin } from "./AdminProvider";
import { SchoolLogo, LogoWatermark } from "@/components/demo/SchoolLogo";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;
const OUTPUT = 512;

type Point = { x: number; y: number };
type FieldErrors = Partial<Record<"firstName" | "lastName" | "number" | "position" | "height" | "funFact" | "photo", string>>;

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function statusHelp(status: PlayerStatus): string {
  if (status === "draft") return "Not in the fan program until reviewed and published.";
  if (status === "reviewed") return "Checked by staff. Goes live when the roster is published.";
  if (status === "published") return "Live in the fan program.";
  return "Hidden from the fan program.";
}

export function PlayerCard({
  player,
  roster,
  list,
  branding,
  teamLabel,
  canEdit,
  isNew,
  openPhotoPicker,
  onClose,
  onSave,
  onRemove,
  onStep,
}: {
  player: RosterPlayer;
  roster: RosterPlayer[];
  list: RosterPlayer[];
  branding: BrandingState;
  teamLabel: string;
  canEdit: boolean;
  isNew: boolean;
  openPhotoPicker?: boolean;
  onClose: () => void;
  onSave: (player: RosterPlayer, stayOpen?: boolean) => void;
  onRemove: () => void;
  onStep: (id: string) => void;
}) {
  const { setLeaveGuard } = useAdmin();
  const dialogRef = useRef<HTMLDivElement>(null);
  const saveRef = useRef<(after?: () => void) => boolean>(() => false);
  const closeCardRef = useRef(onClose);
  closeCardRef.current = onClose;
  const closeRef = useRef<HTMLButtonElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const addPhotoRef = useRef<HTMLButtonElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const leaveAction = useRef<null | (() => void)>(null);

  const existingSrc = !player.hidePhoto ? player.photoDataUrl || player.photo || "" : "";
  const [draft, setDraft] = useState<RosterPlayer>(player);
  const [src, setSrc] = useState(existingSrc);
  const [removedPhoto, setRemovedPhoto] = useState(false);
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [cropDirty, setCropDirty] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [photoError, setPhotoError] = useState("");
  const [confirmRemovePhoto, setConfirmRemovePhoto] = useState(false);
  const [confirmRemovePlayer, setConfirmRemovePlayer] = useState(false);
  const [guard, setGuard] = useState(false);
  const [saving, setSaving] = useState(false);
  const [stage, setStage] = useState(260);
  const [preview, setPreview] = useState("");
  const [announcePos, setAnnouncePos] = useState("");
  const [statusChosen, setStatusChosen] = useState(false);

  const index = list.findIndex((p) => p.id === player.id);
  const prev = index > 0 ? list[index - 1] : null;
  const next = index >= 0 && index < list.length - 1 ? list[index + 1] : null;
  const displayName = displayPlayerName(draft.firstName, draft.lastName) || player.name || "New player";
  const hasPhoto = Boolean(src) && !removedPhoto;
  const teamName = cardTeamName(branding);

  const dirty = useMemo(() => {
    if (isNew) {
      return Boolean(draft.firstName || draft.lastName || draft.number || draft.position || draft.height || draft.funFact || src || cropDirty);
    }
    return (
      draft.firstName !== player.firstName ||
      draft.lastName !== player.lastName ||
      draft.number !== player.number ||
      draft.position !== player.position ||
      draft.classYear !== player.classYear ||
      draft.status !== player.status ||
      draft.height !== player.height ||
      draft.funFact !== player.funFact ||
      cropDirty ||
      removedPhoto ||
      (src && src !== existingSrc)
    );
  }, [cropDirty, draft, existingSrc, isNew, player, removedPhoto, src]);

  useEffect(() => {
    closeRef.current?.focus();
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  useEffect(() => {
    setDraft(player);
    const nextSrc = !player.hidePhoto ? player.photoDataUrl || player.photo || "" : "";
    setSrc(nextSrc);
    setRemovedPhoto(false);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setCropDirty(false);
    setErrors({});
    setPhotoError("");
    setPreview("");
  }, [player]);

  useEffect(() => {
    const measure = () => setStage(window.matchMedia("(max-width: 820px)").matches ? 236 : 262);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    if (!openPhotoPicker) return;
    const t = window.setTimeout(() => {
      if (window.matchMedia("(max-width: 820px)").matches) addPhotoRef.current?.focus();
      else fileRef.current?.click();
    }, 40);
    return () => window.clearTimeout(t);
  }, [openPhotoPicker, player.id]);

  useEffect(() => {
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setNatural({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = src;
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (!natural.w || !src || !img || removedPhoto) {
      setPreview("");
      return;
    }
    setPreview(renderCrop(img, natural, stage, zoom, offset, 160));
  }, [src, natural, stage, zoom, offset, removedPhoto]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestLeave(onClose);
      }
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        if (prev) requestLeave(() => stepTo(prev));
      }
      if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        if (next) requestLeave(() => stepTo(next));
      }
      if (e.key === "Tab" && dialogRef.current) {
        const nodes = [...dialogRef.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
          (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1,
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function coverScale(w: number, h: number, size: number) {
    if (!w || !h) return 1;
    return Math.max(size / w, size / h);
  }

  function clampOffset(nextOff: Point, nextZoom: number, size = stage, w = natural.w, h = natural.h): Point {
    const scale = coverScale(w, h, size) * nextZoom;
    const maxX = Math.max(0, (w * scale - size) / 2);
    const maxY = Math.max(0, (h * scale - size) / 2);
    return { x: clamp(nextOff.x, -maxX, maxX), y: clamp(nextOff.y, -maxY, maxY) };
  }

  function resetView() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setCropDirty(true);
  }

  function applyZoom(nextZoom: number) {
    const z = clamp(Math.round(nextZoom / ZOOM_STEP) * ZOOM_STEP, MIN_ZOOM, MAX_ZOOM);
    setZoom(z);
    setOffset((cur) => clampOffset(cur, z));
    setCropDirty(true);
  }

  function loadFile(file: File) {
    setPhotoError("");
    const okType = ["image/jpeg", "image/png", "image/webp"].includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!okType) {
      setPhotoError("Please choose a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("That photo is over 5 MB. Choose a smaller image.");
      return;
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth < 256 || img.naturalHeight < 256) {
        URL.revokeObjectURL(url);
        if (objectUrlRef.current === url) objectUrlRef.current = null;
        setPhotoError("Photo must be at least 256×256 px so it stays sharp on phones.");
        return;
      }
      setSrc(url);
      setRemovedPhoto(false);
      setNatural({ w: img.naturalWidth, h: img.naturalHeight });
      imgRef.current = img;
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setCropDirty(true);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (objectUrlRef.current === url) objectUrlRef.current = null;
      setPhotoError("Please choose a JPG, PNG, or WebP photo.");
    };
    img.src = url;
  }

  function changedFields(): string[] {
    const fields: string[] = [];
    if (draft.firstName !== player.firstName) fields.push("first name");
    if (draft.lastName !== player.lastName) fields.push("last name");
    if (draft.number !== player.number) fields.push("jersey number");
    if (draft.position !== player.position) fields.push("position");
    if (draft.classYear !== player.classYear) fields.push("grade");
    if (draft.status !== player.status) fields.push("roster status");
    if (draft.height !== player.height) fields.push("height");
    if (draft.funFact !== player.funFact) fields.push("fun fact");
    if (cropDirty || removedPhoto || (src && src !== existingSrc)) fields.push("photo");
    return fields;
  }

  function requestLeave(action: () => void) {
    if (saving) return;
    if (dirty && canEdit) {
      leaveAction.current = action;
      setGuard(true);
      return;
    }
    action();
  }

  function stepTo(target: RosterPlayer) {
    setAnnouncePos(`Player ${list.findIndex((p) => p.id === target.id) + 1} of ${list.length}`);
    onStep(target.id);
  }

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {};
    const first = draft.firstName.trim();
    const last = draft.lastName.trim();
    if (!first || first.length > 30) nextErrors.firstName = "Enter a first name.";
    if (!last || last.length > 30) nextErrors.lastName = "Enter a last name.";
    const jersey = normalizeJersey(draft.number);
    const num = Number(jersey);
    if (!jersey || !Number.isInteger(num) || num < 0 || num > 99) nextErrors.number = "Add a jersey number (0–99).";
    else {
      const clash = roster.find((p) => p.number === jersey && p.id !== player.id && p.team === player.team);
      if (clash) nextErrors.number = `Jersey #${jersey} is already assigned to ${clash.name} on the ${teamLabel}. Choose a different number.`;
    }
    if (!POSITIONS.includes(draft.position as (typeof POSITIONS)[number])) nextErrors.position = "Choose a position.";
    const height = parseHeight(draft.height);
    if (!height.ok) nextErrors.height = "Use feet and inches, like 5′10″.";
    if (draft.funFact.length > 80) nextErrors.funFact = "Keep the fun fact to 80 characters.";
    return nextErrors;
  }

  function save(after?: () => void) {
    if (!canEdit || saving) return false;
    const nextErrors = validate();
    setErrors(nextErrors);
    const keys = Object.keys(nextErrors);
    if (keys.length) {
      setGuard(false);
      const id = keys[0];
      window.setTimeout(() => document.getElementById(`pc-${id}`)?.focus(), 0);
      return false;
    }
    setSaving(true);
    const height = parseHeight(draft.height);
    const jersey = normalizeJersey(draft.number);
    const firstName = draft.firstName.trim();
    const lastName = draft.lastName.trim();
    let status = draft.status;
    const otherEdits = changedFields().some((field) => field !== "roster status");
    if (!isNew && player.status === "published" && otherEdits && draft.status === "published" && !statusChosen) {
      status = "reviewed";
    }
    const img = imgRef.current;
    let photo: string | null | undefined = undefined;
    if (removedPhoto) photo = null;
    else if (src && img && natural.w && (cropDirty || src !== existingSrc || isNew)) photo = renderCrop(img, natural, stage, zoom, offset, OUTPUT);
    const saved: RosterPlayer = {
      ...draft,
      firstName,
      lastName,
      name: displayPlayerName(firstName, lastName),
      number: jersey,
      height: height.ok ? height.value : "",
      funFact: draft.funFact.trim(),
      status,
      hidePhoto: photo === null ? false : draft.hidePhoto,
      photoDataUrl: photo === undefined ? draft.photoDataUrl : photo,
      photo: photo === null ? undefined : draft.photo,
    };
    window.setTimeout(() => {
      onSave(saved, Boolean(after));
      setSaving(false);
      after?.();
    }, 180);
    return true;
  }
  saveRef.current = save;

  useEffect(() => {
    if (!dirty || !canEdit) {
      setLeaveGuard(null);
      return;
    }
    setLeaveGuard({
      title: `Save changes to ${displayName}?`,
      body: `You changed the ${changedFields().join(" and ") || "player card"}. If you leave now, those changes are lost.`,
      save: () =>
        new Promise<boolean>((resolve) => {
          const ok = saveRef.current(() => resolve(true));
          if (!ok) resolve(false);
        }),
      discard: () => closeCardRef.current(),
    });
    return () => setLeaveGuard(null);
  }, [canEdit, dirty, displayName, setLeaveGuard]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!src || !canEdit) return;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setOffset(clampOffset({ x: dragRef.current.ox + dx, y: dragRef.current.oy + dy }, zoom));
    setCropDirty(true);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (!canEdit) return;
    const step = e.shiftKey ? 16 : 4;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setOffset((cur) => clampOffset({ x: cur.x - step, y: cur.y }, zoom));
      setCropDirty(true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setOffset((cur) => clampOffset({ x: cur.x + step, y: cur.y }, zoom));
      setCropDirty(true);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOffset((cur) => clampOffset({ x: cur.x, y: cur.y - step }, zoom));
      setCropDirty(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setOffset((cur) => clampOffset({ x: cur.x, y: cur.y + step }, zoom));
      setCropDirty(true);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      applyZoom(zoom + ZOOM_STEP);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      applyZoom(zoom - ZOOM_STEP);
    } else if (e.key === "0") {
      e.preventDefault();
      resetView();
    }
  }

  const scale = coverScale(natural.w, natural.h, stage) * zoom;
  const drawW = natural.w * scale;
  const drawH = natural.h * scale;
  const errorCount = Object.keys(errors).length + (photoError ? 1 : 0);
  const fanPhoto = preview || (hasPhoto ? src : "");
  const initials = isNew && !draft.firstName && !draft.lastName ? "?" : playerInitials(displayName);
  const extra = fanExtraLine({ height: parseHeight(draft.height).ok ? (parseHeight(draft.height) as { ok: true; value: string }).value : draft.height, funFact: draft.funFact });
  const gradeLine = [classLabel(draft.classYear), teamLabel].filter(Boolean).join(" · ");

  function patch<K extends keyof RosterPlayer>(key: K, value: RosterPlayer[K]) {
    if (key === "status") setStatusChosen(true);
    setDraft((cur) => ({ ...cur, [key]: value }));
    setErrors((cur) => {
      const copy = { ...cur };
      delete copy[key as keyof FieldErrors];
      return copy;
    });
  }

  return (
    <div
      className="a-modal-back pc-back"
      onClick={() => requestLeave(onClose)}
    >
      <div
        ref={dialogRef}
        className="pc"
        role="dialog"
        aria-modal="true"
        aria-label={`Player card, ${isNew ? "new player" : displayName}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pc-head">
          <SchoolLogo branding={branding} className="pc-crest" />
          <div>
            <div className="pc-kicker">{isNew ? "Player card · New player" : `Player card · ${teamLabel} roster`}</div>
            <div className="pc-team">{teamName}</div>
          </div>
          <div className="pc-season">
            <div className="s">Fall 2026</div>
            <div className="t">Varsity football</div>
          </div>
          {!isNew ? (
            <div className="pc-step" role="group" aria-label="Move between players">
              <button type="button" disabled={!prev || saving} aria-label={prev ? `Previous player, #${prev.number} ${prev.name}` : "Previous player"} onClick={() => prev && requestLeave(() => stepTo(prev))}>
                ‹
              </button>
              <span className="pos">
                {index + 1} of {list.length}
              </span>
              <button type="button" disabled={!next || saving} aria-label={next ? `Next player, #${next.number} ${next.name}` : "Next player"} onClick={() => next && requestLeave(() => stepTo(next))}>
                ›
              </button>
            </div>
          ) : null}
          <button ref={closeRef} type="button" className="pc-x" aria-label="Close player card" disabled={saving} onClick={() => requestLeave(onClose)}>
            ×
          </button>
        </div>

        <div className="pc-step-phone">
          <button type="button" disabled={!prev || isNew || saving} aria-label={prev ? `Previous player, #${prev.number} ${prev.name}` : "Previous player"} onClick={() => prev && requestLeave(() => stepTo(prev))}>
            ‹
          </button>
          <div className="mid">
            <b>
              {displayName}
              {draft.number ? ` · #${draft.number} ${draft.position}` : ""}
            </b>
            {isNew ? "New player" : `${index + 1} of ${list.length} · ${teamLabel} roster`}
          </div>
          <button type="button" disabled={!next || isNew || saving} aria-label={next ? `Next player, #${next.number} ${next.name}` : "Next player"} onClick={() => next && requestLeave(() => stepTo(next))}>
            ›
          </button>
        </div>
        <p className="a-vh" aria-live="polite">
          {announcePos}
        </p>

        {!canEdit ? <p className="pc-role">Viewing as Cheer — switch to School or Booster club to edit rosters.</p> : null}

        <div className="pc-body">
          <LogoWatermark branding={branding} className="pc-wm" />
          <div className="pc-photo">
            <div className="pc-lbl">Photo</div>
            {hasPhoto ? (
              <>
                <div
                  className="pc-stage"
                  tabIndex={0}
                  role="application"
                  aria-label="Photo crop area. Use arrow keys to move, plus or minus to zoom."
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={() => {
                    dragRef.current = null;
                  }}
                  onPointerCancel={() => {
                    dragRef.current = null;
                  }}
                  onTouchStart={(e) => {
                    if (e.touches.length === 2) {
                      const dx = e.touches[0].clientX - e.touches[1].clientX;
                      const dy = e.touches[0].clientY - e.touches[1].clientY;
                      pinchRef.current = { dist: Math.hypot(dx, dy), zoom };
                      dragRef.current = null;
                    }
                  }}
                  onTouchMove={(e) => {
                    if (e.touches.length === 2 && pinchRef.current) {
                      e.preventDefault();
                      const dx = e.touches[0].clientX - e.touches[1].clientX;
                      const dy = e.touches[0].clientY - e.touches[1].clientY;
                      applyZoom(pinchRef.current.zoom * (Math.hypot(dx, dy) / pinchRef.current.dist));
                    }
                  }}
                  onKeyDown={onKeyDown}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    draggable={false}
                    style={{
                      width: drawW || stage,
                      height: drawH || stage,
                      transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                    }}
                  />
                  <span className="pc-ring" aria-hidden="true" />
                  <span className="pc-cross" aria-hidden="true" />
                  <span className="pc-eyes" aria-hidden="true" />
                </div>
                <p className="pc-cap pc-cap-desk">Center the face inside the ring, eyes near the dashed line</p>
                <p className="pc-cap pc-cap-phone">Drag or pinch to center the face, eyes near the dashed line</p>
                <div className="pc-zoom">
                  <button type="button" className="a-icon-btn" aria-label="Zoom out" disabled={!canEdit} onClick={() => applyZoom(zoom - ZOOM_STEP)}>
                    −
                  </button>
                  <input type="range" min={MIN_ZOOM} max={MAX_ZOOM} step={ZOOM_STEP} value={zoom} aria-label="Zoom" disabled={!canEdit} onChange={(e) => applyZoom(Number(e.target.value))} />
                  <button type="button" className="a-icon-btn" aria-label="Zoom in" disabled={!canEdit} onClick={() => applyZoom(zoom + ZOOM_STEP)}>
                    +
                  </button>
                  <button type="button" className="a-btn sm" disabled={!canEdit} onClick={resetView}>
                    Reset
                  </button>
                </div>
                <p className="pc-kbd">Drag to move · Arrow keys move · + / − zoom · 0 resets</p>
                {canEdit ? (
                  <div className="pc-photo-acts">
                    <button type="button" className="a-btn" onClick={() => fileRef.current?.click()}>
                      Replace photo
                    </button>
                    <button type="button" className="a-btn danger" onClick={() => setConfirmRemovePhoto(true)}>
                      Remove photo
                    </button>
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <div className="pc-nophoto" aria-hidden="true">
                  {initials}
                </div>
                <p className="pc-cap">No photo yet. Fans see these initials.</p>
                {canEdit ? (
                  <button ref={addPhotoRef} type="button" className="a-btn pri" onClick={() => fileRef.current?.click()}>
                    Add photo
                  </button>
                ) : null}
              </>
            )}
            <p className="pc-rules">
              JPG, PNG or WebP · at least 256×256 px · max 5 MB
              {hasPhoto ? (
                <>
                  <br />
                  Saved at 512×512 · Zoom {zoom.toFixed(2)}×
                </>
              ) : player.source === "csv" ? (
                <>
                  <br />
                  Added via CSV import
                </>
              ) : null}
            </p>
            {photoError ? (
              <p className="a-field-err" role="alert">
                {photoError}
              </p>
            ) : null}
          </div>

          <div className="pc-info">
            <div className="pc-fan-h">
              <span className="pc-lbl">Live fan program preview</span>
              <span className="pc-hint">Updates as you type</span>
            </div>
            <div className="pc-fan id-mini">
              <header className="id-mini-h">
                <SchoolLogo branding={branding} className="id-mini-logo" />
                <div>
                  <small>Player card</small>
                  <strong>{teamName}</strong>
                </div>
                <span className="id-mini-season">Fall 2026</span>
              </header>
              <div className="id-mini-b">
                <LogoWatermark branding={branding} className="id-mini-wm" />
                <span className={`pc-fan-photo roster-photo${fanPhoto ? "" : " init"}`}>
                  {fanPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={fanPhoto} alt="" />
                  ) : (
                    <span aria-hidden="true">{initials}</span>
                  )}
                </span>
                <span className="pc-fan-num roster-num">{normalizeJersey(draft.number) || "—"}</span>
                <span className="roster-name">
                  <strong>{displayName}</strong>
                  <span className="a-m">{gradeLine}</span>
                  {extra ? <span className="pc-extra">{extra}</span> : null}
                </span>
                <span className="pc-fan-pos roster-pos">{draft.position || "—"}</span>
              </div>
            </div>

            <div className="pc-fields">
              <label className={errors.firstName ? "bad" : ""}>
                First name
                <input id="pc-firstName" value={draft.firstName} disabled={!canEdit} aria-invalid={Boolean(errors.firstName)} aria-describedby={errors.firstName ? "pc-firstName-err" : undefined} onChange={(e) => patch("firstName", e.target.value)} />
                {errors.firstName ? (
                  <span id="pc-firstName-err" className="a-field-err" role="alert">
                    {errors.firstName}
                  </span>
                ) : null}
              </label>
              <label className={errors.lastName ? "bad" : ""}>
                Last name
                <input id="pc-lastName" value={draft.lastName} disabled={!canEdit} aria-invalid={Boolean(errors.lastName)} aria-describedby={errors.lastName ? "pc-lastName-err" : undefined} onChange={(e) => patch("lastName", e.target.value)} />
                {errors.lastName ? (
                  <span id="pc-lastName-err" className="a-field-err" role="alert">
                    {errors.lastName}
                  </span>
                ) : null}
              </label>
              <div className="pc-row3">
                <label className={errors.number ? "bad" : ""}>
                  Jersey #
                  <input id="pc-number" value={draft.number} inputMode="numeric" disabled={!canEdit} aria-invalid={Boolean(errors.number)} aria-describedby={errors.number ? "pc-number-err" : undefined} onChange={(e) => patch("number", e.target.value)} />
                </label>
                <label className={errors.position ? "bad" : ""}>
                  Position
                  <select id="pc-position" value={draft.position} disabled={!canEdit} aria-invalid={Boolean(errors.position)} onChange={(e) => patch("position", e.target.value)}>
                    <option value="">Choose a position</option>
                    {POSITIONS.map((p) => (
                      <option key={p} value={p}>
                        {positionOption(p)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="pc-grade">
                  Grade
                  <select value={draft.classYear} disabled={!canEdit} onChange={(e) => patch("classYear", e.target.value as ClassYear | "")}>
                    <option value=""> </option>
                    {CLASS_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {classLabel(y)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {errors.number ? (
                <p id="pc-number-err" className="a-field-err pc-span" role="alert">
                  {errors.number}
                </p>
              ) : null}
              {errors.position ? (
                <p className="a-field-err pc-span" role="alert">
                  {errors.position}
                </p>
              ) : null}
              <label>
                Roster status
                <select value={draft.status === "hidden" ? "draft" : draft.status} disabled={!canEdit} onChange={(e) => patch("status", e.target.value as PlayerStatus)}>
                  <option value="draft">Draft</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="published">Published</option>
                </select>
                <span className="pc-help">{statusHelp(draft.status)}</span>
              </label>
              <label className={errors.height ? "bad" : ""}>
                Height <span className="opt">(optional, fans see it)</span>
                <input id="pc-height" value={draft.height} placeholder="Add height" disabled={!canEdit} aria-invalid={Boolean(errors.height)} onChange={(e) => patch("height", e.target.value)} />
                {errors.height ? (
                  <span className="a-field-err" role="alert">
                    {errors.height}
                  </span>
                ) : null}
              </label>
              <label className="pc-span">
                Fun fact <span className="opt">(optional, fans see it · keep it about the sport)</span>
                <textarea id="pc-funFact" maxLength={80} rows={2} value={draft.funFact} placeholder="Add a short fun fact" disabled={!canEdit} onChange={(e) => patch("funFact", e.target.value)} />
                <span className="pc-count">{draft.funFact.length} / 80</span>
              </label>
            </div>
            <p className="pc-privacy">Students are minors. Only add what's printed in a game program: no birthdays, addresses, phone numbers, emails or student ID numbers. Changes stay in this browser for the demo and reach fans only after staff publish.</p>
          </div>
        </div>

        <div className="pc-foot">
          {canEdit && !isNew ? (
            <button type="button" className="a-btn quiet" onClick={() => setConfirmRemovePlayer(true)}>
              Remove from roster
            </button>
          ) : (
            <span />
          )}
          <span className="pc-foot-status">
            {saving ? "Saving…" : errorCount ? `Fix ${errorCount} ${errorCount === 1 ? "error" : "errors"} to save` : dirty && canEdit ? "● Unsaved changes" : ""}
          </span>
          {canEdit ? (
            <>
              <button type="button" className="a-btn" disabled={saving} onClick={() => requestLeave(onClose)}>
                Cancel
              </button>
              <button type="button" className="a-btn pri" disabled={saving || (!isNew && !dirty)} onClick={() => save()}>
                {saving ? "Saving…" : isNew ? "Add player" : "Save changes"}
              </button>
            </>
          ) : (
            <button type="button" className="a-btn" onClick={onClose}>
              Close
            </button>
          )}
        </div>

        <input
          ref={fileRef}
          className="a-vh"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) loadFile(file);
            e.target.value = "";
          }}
        />
      </div>

      {guard ? (
        <div className="pc-guard-back" onClick={(e) => e.stopPropagation()}>
          <div className="a-confirm pc-guard" role="alertdialog" aria-labelledby="pc-guard-title">
            <h2 id="pc-guard-title">Save changes to {displayName}?</h2>
            <p>
              You changed the {changedFields().join(" and ") || "player card"}. If you leave now, those changes are lost.
            </p>
            <div className="a-dialog-acts">
              <button type="button" className="a-btn" onClick={() => setGuard(false)}>
                Keep editing
              </button>
              <button
                type="button"
                className="a-btn danger"
                onClick={() => {
                  setGuard(false);
                  leaveAction.current?.();
                }}
              >
                Discard changes
              </button>
              <button
                type="button"
                className="a-btn pri"
                onClick={() => {
                  const action = leaveAction.current;
                  save(() => action?.());
                }}
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {confirmRemovePhoto ? (
        <ConfirmDialog
          title={`Remove ${displayName}'s photo?`}
          body="Their initials will appear on the roster instead."
          confirmLabel="Remove photo"
          danger
          onCancel={() => setConfirmRemovePhoto(false)}
          onConfirm={() => {
            setConfirmRemovePhoto(false);
            setRemovedPhoto(true);
            setSrc("");
            setCropDirty(true);
          }}
        />
      ) : null}

      {confirmRemovePlayer ? (
        <ConfirmDialog
          title={`Remove ${displayName} from the roster?`}
          body="You can undo this right after."
          confirmLabel="Remove from roster"
          danger
          onCancel={() => setConfirmRemovePlayer(false)}
          onConfirm={() => {
            setConfirmRemovePlayer(false);
            onRemove();
          }}
        />
      ) : null}
    </div>
  );
}

function renderCrop(img: HTMLImageElement, natural: { w: number; h: number }, stage: number, zoom: number, offset: Point, size: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx || !natural.w) return img.src;
  const scale = Math.max(stage / natural.w, stage / natural.h) * zoom;
  const ratio = size / stage;
  const drawW = natural.w * scale * ratio;
  const drawH = natural.h * scale * ratio;
  const x = size / 2 - drawW / 2 + offset.x * ratio;
  const y = size / 2 - drawH / 2 + offset.y * ratio;
  ctx.fillStyle = "#cfcac0";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, x, y, drawW, drawH);
  try {
    return canvas.toDataURL("image/webp", 0.86);
  } catch {
    return canvas.toDataURL("image/png");
  }
}

export { playerHasPhoto };
