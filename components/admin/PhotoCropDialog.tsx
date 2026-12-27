"use client";

import { useEffect, useRef, useState } from "react";
import { playerInitials } from "@/lib/demo-data";
import { classLabel, type RosterPlayer } from "@/lib/game-day";
import { ConfirmDialog } from "./AdminDialogs";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;
const OUTPUT = 512;

type Point = { x: number; y: number };

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function PhotoCropDialog({
  player,
  teamLabel,
  onCancel,
  onSave,
  onRemove,
}: {
  player: RosterPlayer;
  teamLabel: string;
  onCancel: () => void;
  onSave: (dataUrl: string) => void;
  onRemove: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const existing = player.photoDataUrl || player.photo || "";
  const [src, setSrc] = useState(existing);
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [stage, setStage] = useState(260);
  const [preview, setPreview] = useState("");

  const hasPhoto = Boolean(player.photoDataUrl || player.photo);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    };
  }, []);

  useEffect(() => {
    const measure = () => setStage(window.matchMedia("(max-width: 820px)").matches ? 220 : 260);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirmRemove) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmRemove, onCancel]);

  function coverScale(w: number, h: number, size: number) {
    if (!w || !h) return 1;
    return Math.max(size / w, size / h);
  }

  function clampOffset(next: Point, nextZoom: number, size = stage, w = natural.w, h = natural.h): Point {
    const scale = coverScale(w, h, size) * nextZoom;
    const maxX = Math.max(0, (w * scale - size) / 2);
    const maxY = Math.max(0, (h * scale - size) / 2);
    return { x: clamp(next.x, -maxX, maxX), y: clamp(next.y, -maxY, maxY) };
  }

  function resetView() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function applyZoom(next: number) {
    const z = clamp(Math.round(next / ZOOM_STEP) * ZOOM_STEP, MIN_ZOOM, MAX_ZOOM);
    setZoom(z);
    setOffset((cur) => clampOffset(cur, z));
  }

  function loadFile(file: File) {
    setError("");
    const okType = ["image/jpeg", "image/png", "image/webp"].includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!okType) {
      setError("Please choose a JPG, PNG, or WebP photo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("That photo is over 5 MB. Choose a smaller image.");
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
        setError("Photo must be at least 256×256 px so it stays sharp on phones.");
        return;
      }
      setSrc(url);
      setNatural({ w: img.naturalWidth, h: img.naturalHeight });
      imgRef.current = img;
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (objectUrlRef.current === url) objectUrlRef.current = null;
      setError("Please choose a JPG, PNG, or WebP photo.");
    };
    img.src = url;
  }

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
    if (!natural.w || !src || !img) {
      setPreview("");
      return;
    }
    setPreview(renderCrop(img, natural, stage, zoom, offset, 160));
  }, [src, natural, stage, zoom, offset]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!src) return;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setOffset(clampOffset({ x: dragRef.current.ox + dx, y: dragRef.current.oy + dy }, zoom));
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  function onTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), zoom };
      dragRef.current = null;
    }
  }

  function onTouchMove(e: React.TouchEvent<HTMLDivElement>) {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      applyZoom(pinchRef.current.zoom * (dist / pinchRef.current.dist));
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 16 : 4;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setOffset((cur) => clampOffset({ x: cur.x - step, y: cur.y }, zoom));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setOffset((cur) => clampOffset({ x: cur.x + step, y: cur.y }, zoom));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOffset((cur) => clampOffset({ x: cur.x, y: cur.y - step }, zoom));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setOffset((cur) => clampOffset({ x: cur.x, y: cur.y + step }, zoom));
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

  function save() {
    const img = imgRef.current;
    if (!src || !natural.w || !img) {
      setError("Please choose a JPG, PNG, or WebP photo.");
      fileRef.current?.click();
      return;
    }
    onSave(renderCrop(img, natural, stage, zoom, offset, OUTPUT));
  }

  const scale = coverScale(natural.w, natural.h, stage) * zoom;
  const drawW = natural.w * scale;
  const drawH = natural.h * scale;

  return (
    <div className="a-modal-back">
      <div className="a-crop" role="dialog" aria-modal="true" aria-labelledby="crop-title">
        <div className="a-crop-h">
          <div>
            <h2 id="crop-title">
              Player Photo — #{player.number} {player.name} ({player.position})
            </h2>
            <p>Drag to center face · Eyes near the gold dashed line</p>
          </div>
          <button type="button" className="a-close" aria-label="Close" onClick={onCancel}>
            ×
          </button>
        </div>
        <div className="a-crop-b">
          <div className="a-crop-stage-wrap">
            <div
              ref={stageRef}
              className="a-crop-stage"
              style={{ width: stage, height: stage }}
              tabIndex={0}
              role="application"
              aria-label="Photo crop area. Use arrow keys to move, plus or minus to zoom."
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onKeyDown={onKeyDown}
            >
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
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
              ) : (
                <span className="a-crop-empty">Choose a photo to crop</span>
              )}
              <span className="a-crop-ring" aria-hidden="true" />
              <span className="a-crop-cross" aria-hidden="true" />
              <span className="a-crop-eyes" aria-hidden="true" />
            </div>
            <p className="a-crop-hint">Center face inside the ring — eyes near the dashed line</p>
            <div className="a-crop-zoom">
              <button type="button" className="a-icon-btn" aria-label="Zoom out" onClick={() => applyZoom(zoom - ZOOM_STEP)}>
                –
              </button>
              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={ZOOM_STEP}
                value={zoom}
                aria-label="Zoom"
                onChange={(e) => applyZoom(Number(e.target.value))}
              />
              <button type="button" className="a-icon-btn" aria-label="Zoom in" onClick={() => applyZoom(zoom + ZOOM_STEP)}>
                +
              </button>
              <button type="button" className="a-btn sm" onClick={resetView}>
                Reset
              </button>
            </div>
            <p className="a-m">Keyboard: Arrow keys move · + / − zoom · 0 resets</p>
          </div>
          <div className="a-crop-side">
            <p className="a-eyebrow">Live fan program preview</p>
            <div className="a-fan-card">
              <span className="a-fan-photo">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="" />
                ) : (
                  <span aria-hidden="true">{playerInitials(player.name)}</span>
                )}
              </span>
              <span className="a-fan-num">{player.number}</span>
              <span>
                <strong>{player.name}</strong>
                <span className="a-m">
                  {classLabel(player.classYear)} · {player.position}
                  <br />
                  {teamLabel}
                </span>
              </span>
              <span className="a-pill grey">{player.position}</span>
            </div>
            <p className="a-note">Photo rules: JPG, PNG, or WebP · min 256×256 px · max 5 MB. Stays in this browser for the demo and resets with Reset demo.</p>
            {error ? (
              <p className="a-field-err" role="alert">
                {error}
              </p>
            ) : null}
            <div className="a-acts">
              <button type="button" className="a-btn" onClick={() => fileRef.current?.click()}>
                {src ? "Replace photo" : "Upload photo"}
              </button>
              {hasPhoto || src ? (
                <button type="button" className="a-btn danger" onClick={() => setConfirmRemove(true)}>
                  Remove photo
                </button>
              ) : null}
            </div>
            <p className="a-m">Staff review required before publishing student photos to the fan roster.</p>
          </div>
        </div>
        <div className="a-crop-f">
          <span className="a-m">
            Zoom: {zoom.toFixed(2)}× · Saved at 512×512
          </span>
          <div className="a-acts">
            <button type="button" className="a-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className="a-btn pri" onClick={save}>
              Save photo
            </button>
          </div>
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
      {confirmRemove ? (
        <ConfirmDialog
          title={`Remove ${player.name}'s photo?`}
          body="Their initials will appear on the roster instead."
          confirmLabel="Remove photo"
          danger
          onCancel={() => setConfirmRemove(false)}
          onConfirm={() => {
            setConfirmRemove(false);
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
