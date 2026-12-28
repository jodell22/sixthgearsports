"use client";

import { useState } from "react";

export function SponsorVisit({
  id,
  siteLabel,
  label,
  className,
  accessibleName,
  children,
}: {
  id: string;
  siteLabel: string;
  label?: string;
  className?: string;
  accessibleName?: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} aria-label={accessibleName} onClick={() => setOpen(true)}>
        {children ?? label}
      </button>
      {open ? (
        <div className="demo-sheet-back" onClick={() => setOpen(false)}>
          <div className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby={`sponsor-sheet-${id}`} onClick={(e) => e.stopPropagation()}>
            <h2 id={`sponsor-sheet-${id}`}>Sample sponsor</h2>
            <p>In a live program this opens {siteLabel}.</p>
            <button type="button" className="demo-sheet-close" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
