import { SponsorMark } from "./SponsorMark";
import type { Sponsor } from "@/lib/demo-data";

export function AdCard({ sponsor }: { sponsor: Sponsor }) {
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
          <a href={sponsor.phoneHref}>Call {sponsor.phone}</a>
          <a href={sponsor.siteHref} rel="noopener noreferrer">
            Visit {sponsor.siteLabel}
          </a>
        </div>
      </div>
    </article>
  );
}
