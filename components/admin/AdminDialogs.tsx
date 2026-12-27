"use client";

import { useEffect, useId, useRef } from "react";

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
  const confirmRef = useRef<HTMLButtonElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    (saveRef.current ?? confirmRef.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="a-modal-back" onClick={onCancel}>
      <div className="a-confirm" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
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
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="a-modal-back a-drawer-back" onClick={onClose}>
      <div className="a-drawer" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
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
  return (
    <label className={`a-field${error ? " bad" : ""}`}>
      <span>{label}</span>
      {children}
      {hint ? <span className="a-hint">{hint}</span> : null}
      {error ? (
        <span className="a-field-err" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}
