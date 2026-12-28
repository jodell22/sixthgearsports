"use client";

import { useEffect, useRef } from "react";
import { SponsorMark } from "./SponsorMark";
import { SponsorVisit } from "./SponsorVisit";
import { useAdmin } from "@/components/admin/AdminProvider";
import {
  approvedSponsorsForTier,
  ctaLabelFor,
  goldCapOf,
  promoLineFor,
  siteLabelFor,
  type SponsorInfo,
} from "@/lib/admin-demo";
import { SPONSORS } from "@/lib/demo-data";

function knownOf(info: SponsorInfo) {
  return SPONSORS.find((s) => s.adminId === info.id);
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = (parts.length > 1 ? parts[parts.length - 1]?.[0] : parts[0]?.[1] ?? "") ?? "";
  return `${first}${last}`.toUpperCase() || "S";
}

function SponsorLogo({ info, size }: { info: SponsorInfo; size: "gold" | "silver" | "bronze" | "presented" }) {
  const known = knownOf(info);
  return (
    <div className={`sp-logo sp-logo-${size}`} aria-hidden="true">
      {known ? <SponsorMark id={known.id} /> : <span>{initials(info.name)}</span>}
    </div>
  );
}

export function GoldTopSpot() {
  const { state } = useAdmin();
  const golds = approvedSponsorsForTier(state, "gold");
  const cap = goldCapOf(state);
  if (golds.length === 0) return null;

  if (cap === 1) {
    const item = golds[0];
    const known = knownOf(item.info);
    const promo = promoLineFor(item.info, known?.tagline, known?.offer);
    const site = siteLabelFor(item.info, known?.siteLabel);
    const cta = ctaLabelFor(item.info, known?.siteLabel);
    return (
      <section className="gold-spot gold-presented" aria-labelledby="gold-presented-label">
        <p className="sp-tier-label" id="gold-presented-label">
          Presented by
        </p>
        <SponsorLogo info={item.info} size="presented" />
        <h2 className="gold-presented-name">{item.info.name}</h2>
        {promo ? <p className="sp-promo">{promo}</p> : null}
        {site ? <SponsorVisit id={item.id} siteLabel={site} label={cta} className="button gold-cta" /> : null}
        <p className="sp-contact">Contact through the booster club</p>
      </section>
    );
  }

  return (
    <section className="gold-spot" aria-labelledby="gold-spot-title">
      <p className="gold-eyebrow" id="gold-spot-title">
        Gold sponsors
      </p>
      <div className={`gold-grid gold-grid-${Math.min(golds.length, 3)}`}>
        {golds.map((item) => {
          const known = knownOf(item.info);
          const promo = promoLineFor(item.info, known?.tagline, known?.offer);
          const site = siteLabelFor(item.info, known?.siteLabel);
          const cta = ctaLabelFor(item.info, known?.siteLabel);
          return (
            <article key={item.id} className="gold-card">
              <SponsorLogo info={item.info} size="gold" />
              <div className="gold-copy">
                <p className="sp-tier-label">Gold sponsor</p>
                <h3>{item.info.name}</h3>
                {promo ? <p className="sp-promo">{promo}</p> : null}
                {site ? <SponsorVisit id={item.id} siteLabel={site} label={cta} className="button gold-cta" /> : null}
                <p className="sp-contact">Contact through the booster club</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function SilverCard({ item }: { item: ReturnType<typeof approvedSponsorsForTier>[number] }) {
  const known = knownOf(item.info);
  const promo = promoLineFor(item.info, known?.tagline, known?.offer);
  const site = siteLabelFor(item.info, known?.siteLabel);
  const visit = site ? `Visit ${site}` : `Visit ${item.info.name}`;
  return (
    <article className="silver-card">
      <SponsorLogo info={item.info} size="silver" />
      <p className="sp-tier-label">Silver sponsor</p>
      <h3>{item.info.name}</h3>
      {promo ? <p className="sp-promo">{promo}</p> : null}
      {site ? (
        <SponsorVisit id={item.id} siteLabel={site} label={`${visit} →`} className="silver-visit" accessibleName={`${visit} (opens website)`} />
      ) : null}
      <p className="sp-contact">Contact through the booster club</p>
    </article>
  );
}

export function SilverSection() {
  const { state } = useAdmin();
  const silvers = approvedSponsorsForTier(state, "silver");
  const rowRef = useRef<HTMLDivElement>(null);
  const swipe = silvers.length >= 10;

  useEffect(() => {
    const row = rowRef.current;
    if (!row || !swipe) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 220 : -220;
      row.scrollBy({ left: delta, behavior: "auto" });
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

  function scrollByCard(dir: number) {
    rowRef.current?.scrollBy({ left: dir * 240, behavior: "auto" });
  }

  return (
    <section className="program-section silver-section" id="sponsors" aria-labelledby="sponsors-title">
      <h2 id="sponsors-title">Silver sponsors</h2>
      {swipe ? (
        <>
          <div className="silver-swipe-bar">
            <p className="silver-hint">
              <span className="silver-hint-phone">Swipe to see more →</span>
              <span className="silver-hint-desk">Scroll for more</span>
            </p>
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
            {silvers.map((item) => (
              <SilverCard key={item.id} item={item} />
            ))}
          </div>
        </>
      ) : (
        <div className="silver-grid">
          {silvers.map((item) => (
            <SilverCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}

export function BronzeThanks() {
  const { state } = useAdmin();
  const bronzes = approvedSponsorsForTier(state, "bronze");
  if (bronzes.length === 0) return null;
  return (
    <section className="program-section bronze-thanks" id="thanks" aria-labelledby="thanks-title">
      <h2 id="thanks-title">Thanks to our sponsors</h2>
      <ul className="bronze-list">
        {bronzes.map((item) => {
          const known = knownOf(item.info);
          const site = siteLabelFor(item.info, known?.siteLabel);
          return (
            <li key={item.id}>
              {site ? (
                <SponsorVisit id={item.id} siteLabel={site} className="bronze-link" accessibleName={`${item.info.name} (opens website)`}>
                  {knownOf(item.info) ? <SponsorLogo info={item.info} size="bronze" /> : <span className="bronze-name">{item.info.name}</span>}
                </SponsorVisit>
              ) : knownOf(item.info) ? (
                <SponsorLogo info={item.info} size="bronze" />
              ) : (
                <span className="bronze-name">{item.info.name}</span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="sponsor-prompt">
        Want your business here? <a href="/demo/sponsors">Become a sponsor</a>
      </p>
    </section>
  );
}
