"use client";

import { useEffect, useRef, useState } from "react";
import { SponsorMark } from "./SponsorMark";
import { SponsorVisit } from "./SponsorVisit";
import { sponsorInitials, type FanSponsor } from "@/lib/admin-demo";

const KNOWN_MARKS = new Set(["pizza", "auto", "dentist", "credit", "coffee", "realtor", "gear", "clinic"]);

function SponsorLogo({ sponsor, size }: { sponsor: FanSponsor; size: number }) {
  const known = KNOWN_MARKS.has(sponsor.markId);
  return (
    <div className="tier-logo" style={{ width: size, height: size }} aria-hidden="true">
      {known ? <SponsorMark id={sponsor.markId} /> : <span className="tier-initials">{sponsorInitials(sponsor.name)}</span>}
    </div>
  );
}

function SampleSiteDialog({ id, siteLabel, onClose }: { id: string; siteLabel: string; onClose: () => void }) {
  return (
    <div className="demo-sheet-back" onClick={onClose}>
      <div className="demo-sheet" role="dialog" aria-modal="true" aria-labelledby={`sponsor-sheet-${id}`} onClick={(e) => e.stopPropagation()}>
        <h2 id={`sponsor-sheet-${id}`}>Sample sponsor</h2>
        <p>In a live program this opens {siteLabel}.</p>
        <button type="button" className="demo-sheet-close" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

function GoldCard({ sponsor }: { sponsor: FanSponsor }) {
  return (
    <article className="gold-card">
      <SponsorLogo sponsor={sponsor} size={72} />
      <div className="gold-copy">
        <p className="tier-label">Gold sponsor</p>
        <h3>{sponsor.name}</h3>
        {sponsor.promoLine ? <p className="tier-promo">{sponsor.promoLine}</p> : null}
      </div>
      <SponsorVisit id={sponsor.id} siteLabel={sponsor.siteLabel || sponsor.name} label={sponsor.ctaLabel} className="gold-cta" />
      <p className="tier-contact">Contact through the booster club</p>
    </article>
  );
}

export function GoldTopSpot({ golds, goldCap }: { golds: FanSponsor[]; goldCap: number }) {
  if (golds.length === 0) return null;
  if (goldCap === 1 && golds.length === 1) {
    const sponsor = golds[0];
    return (
      <section className="gold-spot gold-presented" aria-labelledby="gold-presented-title">
        <p className="tier-label" id="gold-presented-title">
          Presented by
        </p>
        <SponsorLogo sponsor={sponsor} size={96} />
        <h2>{sponsor.name}</h2>
        {sponsor.promoLine ? <p className="tier-promo">{sponsor.promoLine}</p> : null}
        <SponsorVisit id={sponsor.id} siteLabel={sponsor.siteLabel || sponsor.name} label={sponsor.ctaLabel} className="gold-cta" />
        <p className="tier-contact">Contact through the booster club</p>
      </section>
    );
  }
  return (
    <section className="gold-spot" aria-labelledby="gold-spot-title">
      <p className="gold-eyebrow" id="gold-spot-title">
        Gold sponsors
      </p>
      <div className={`gold-grid gold-grid-${Math.min(golds.length, 3)}`}>
        {golds.map((sponsor) => (
          <GoldCard key={sponsor.id} sponsor={sponsor} />
        ))}
      </div>
    </section>
  );
}

function SilverCard({ sponsor }: { sponsor: FanSponsor }) {
  return (
    <article className="silver-card">
      <SponsorLogo sponsor={sponsor} size={48} />
      <p className="tier-label">Silver sponsor</p>
      <h3>{sponsor.name}</h3>
      {sponsor.promoLine ? <p className="tier-promo">{sponsor.promoLine}</p> : null}
      <SponsorVisit id={sponsor.id} siteLabel={sponsor.siteLabel || sponsor.name} label={`Visit ${sponsor.siteLabel || sponsor.name} →`} className="silver-visit" />
      <p className="tier-contact">Contact through the booster club</p>
    </article>
  );
}

export function SilverSection({ silvers }: { silvers: FanSponsor[] }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const swipe = silvers.length >= 10;

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !swipe) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      row.scrollBy({ left: event.key === "ArrowRight" ? 220 : -220, behavior: "auto" });
    };
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      target?.closest(".silver-card")?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "auto" });
    };
    row.addEventListener("keydown", onKey);
    row.addEventListener("focusin", onFocus);
    return () => {
      row.removeEventListener("keydown", onKey);
      row.removeEventListener("focusin", onFocus);
    };
  }, [swipe]);

  if (silvers.length === 0) return null;

  function scrollByCard(direction: number) {
    rowRef.current?.scrollBy({ left: direction * 240, behavior: "auto" });
  }

  return (
    <section className="program-section" id="sponsors" aria-labelledby="sponsors-title">
      <h2 id="sponsors-title">Silver sponsors</h2>
      {swipe ? (
        <>
          <div className="silver-swipe-bar">
            <p className="silver-hint-phone">Swipe to see more →</p>
            <p className="silver-hint-desk">Scroll for more</p>
            <div className="silver-swipe-acts">
              <button type="button" className="silver-nav" onClick={() => scrollByCard(-1)} aria-label="Previous Silver sponsors">
                ‹
              </button>
              <button type="button" className="silver-nav" onClick={() => scrollByCard(1)} aria-label="Next Silver sponsors">
                ›
              </button>
            </div>
          </div>
          <div ref={rowRef} className="silver-swipe" tabIndex={0} role="region" aria-label="Silver sponsors">
            {silvers.map((sponsor) => (
              <SilverCard key={sponsor.id} sponsor={sponsor} />
            ))}
          </div>
        </>
      ) : (
        <div className="silver-grid">
          {silvers.map((sponsor) => (
            <SilverCard key={sponsor.id} sponsor={sponsor} />
          ))}
        </div>
      )}
    </section>
  );
}

function BronzeItem({ sponsor }: { sponsor: FanSponsor }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="bronze-link" aria-label={`${sponsor.name} (opens website)`} onClick={() => setOpen(true)}>
        <SponsorLogo sponsor={sponsor} size={32} />
        <span>{sponsor.name}</span>
      </button>
      {open ? <SampleSiteDialog id={`bronze-${sponsor.id}`} siteLabel={sponsor.siteLabel || sponsor.name} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

export function BronzeThanks({ bronzes, showSponsorsAnchor }: { bronzes: FanSponsor[]; showSponsorsAnchor: boolean }) {
  if (bronzes.length === 0) return null;
  return (
    <section className="program-section bronze-thanks" id={showSponsorsAnchor ? "sponsors" : "thanks"} aria-labelledby="thanks-title">
      <h2 id="thanks-title">Thanks to our sponsors</h2>
      <ul className="bronze-list">
        {bronzes.map((sponsor) => (
          <li key={sponsor.id}>
            <BronzeItem sponsor={sponsor} />
          </li>
        ))}
      </ul>
      <p className="sponsor-prompt">
        Want your business here? <a href="/demo/sponsors">Become a sponsor</a>
      </p>
    </section>
  );
}
