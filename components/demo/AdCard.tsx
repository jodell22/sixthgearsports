"use client";

import { useState } from "react";
import { SponsorMark } from "./SponsorMark";
import type { Sponsor } from "@/lib/demo-data";

export function AdCard({ sponsor }: { sponsor: Sponsor }) {
  const [visitOpen, setVisitOpen] = useState(false);

  return (
    <article className="ad-card" style={{ borderTopColor: sponsor.accent }}>
      <div className="ad-logo" style={{ color: sponsor.accent }}>
        <SponsorMark id={sponsor.id} />
      </div>
      <div className="ad-copy">
        <p className="ad-kicker">Sponsor</p>
        <h3>{sponsor.name}</h3>
        {sponsor.tagline ? <p className="ad-tag">{sponsor.tagline}</p> : null}
        {sponsor.offer ? <p className="ad-offer">{sponsor.offer}</p> : null}
        <p className="ad-contact">Contact through the booster club</p>
        {sponsor.siteLabel ? (
          <div className="ad-actions">
            <button type="button" onClick={() => setVisitOpen(true)}>
              Visit {sponsor.siteLabel}
            </button>
          </div>
        ) : null}
      </div>
      {visitOpen && sponsor.siteLabel ? (
        <div className="demo-sheet-back" onClick={() => setVisitOpen(false)}>
          <div className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby={`sponsor-sheet-${sponsor.id}`} onClick={(e) => e.stopPropagation()}>
            <h2 id={`sponsor-sheet-${sponsor.id}`}>Sample sponsor</h2>
            <p>In a live program this opens {sponsor.siteLabel}.</p>
            <button type="button" className="demo-sheet-close" onClick={() => setVisitOpen(false)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
