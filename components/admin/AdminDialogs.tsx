"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef } from "react";

export function focusFirstInvalid() {
  const invalid = document.querySelector<HTMLElement>(
    "[aria-invalid='true'], .a-field.bad input, .a-field.bad textarea, .a-field.bad select, label.bad input, label.bad textarea, label.bad select",
  );
  if (!invalid) return false;
  invalid.focus();
  return true;
}

function focusable(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
    (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1,
  );
}

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel = "Cancel",
  saveLabel,
  danger,
  onCancel,
  onConfirm,
  onSave,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  saveLabel?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onSave?: () => void;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    (saveRef.current ?? confirmRef.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCancelRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const nodes = focusable(dialogRef.current);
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
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.requestAnimationFrame(() => {
        if (focusFirstInvalid()) return;
        if (previous && document.contains(previous) && previous !== document.body) previous.focus();
        else document.getElementById("content")?.focus();
      });
    };
  }, []);

  return (
    <div className="a-modal-back" onClick={onCancel}>
      <div ref={dialogRef} className="a-confirm" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
        <h2 id={titleId}>{title}</h2>
        <p>{body}</p>
        <div className="a-dialog-acts">
          <button type="button" className="a-btn" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button ref={confirmRef} type="button" className={`a-btn ${danger ? "danger" : "pri"}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
          {saveLabel && onSave ? (
            <button ref={saveRef} type="button" className="a-btn pri" onClick={onSave}>
              {saveLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function SideDrawer({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !drawerRef.current) return;
      const nodes = focusable(drawerRef.current);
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
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      if (previous && document.contains(previous) && previous !== document.body) previous.focus();
      else document.getElementById("content")?.focus();
    };
  }, []);

  return (
    <div className="a-modal-back a-drawer-back" onClick={onClose}>
      <div ref={drawerRef} className="a-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
        <div className="a-drawer-h">
          <h2 id={titleId}>{title}</h2>
          <button ref={closeRef} type="button" className="a-close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="a-drawer-b">{children}</div>
        <div className="a-drawer-f">{footer}</div>
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  const control = isValidElement(children)
    ? cloneElement(children as React.ReactElement<{ "aria-invalid"?: boolean }>, error ? { "aria-invalid": true } : {})
    : children;
  return (
    <label className={`a-field${error ? " bad" : ""}`}>
      <span>{label}</span>
      {control}
      {hint ? <span className="a-hint">{hint}</span> : null}
      {error ? (
        <span className="a-field-err" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}
