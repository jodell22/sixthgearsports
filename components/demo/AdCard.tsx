"use client";

import { useState } from "react";
import { SponsorMark } from "./SponsorMark";
import type { Sponsor } from "@/lib/demo-data";

export function AdCard({ sponsor }: { sponsor: Sponsor }) {
  const [sheet, setSheet] = useState<"call" | "visit" | null>(null);

  return (
    <article className="ad-card" style={{ borderTopColor: sponsor.accent }}>
      <div className="ad-logo" style={{ color: sponsor.accent }}>
        <SponsorMark id={sponsor.id} />
      </div>
      <div className="ad-copy">
        <p className="ad-kicker">Sponsor</p>
        <h3>{sponsor.name}</h3>
        <p className="ad-tag">{sponsor.tagline}</p>
        <p className="ad-offer">{sponsor.offer}</p>
        <div className="ad-actions">
          <button type="button" onClick={() => setSheet("call")}>
            Call {sponsor.phone}
          </button>
          <button type="button" onClick={() => setSheet("visit")}>
            Visit {sponsor.siteLabel}
          </button>
        </div>
      </div>
      {sheet ? (
        <div className="demo-sheet-back" onClick={() => setSheet(null)}>
          <div className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby={`sponsor-sheet-${sponsor.id}`} onClick={(e) => e.stopPropagation()}>
            <h2 id={`sponsor-sheet-${sponsor.id}`}>Sample sponsor</h2>
            <p>
              {sheet === "call"
                ? `In a live program this dials ${sponsor.phone}.`
                : `In a live program this opens ${sponsor.siteLabel}.`}
            </p>
            <button type="button" className="demo-sheet-close" onClick={() => setSheet(null)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
