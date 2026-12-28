"use client";

import { useAdmin } from "@/components/admin/AdminProvider";
import { SPONSOR_MAIL } from "@/lib/demo-data";
import { fanGoldSponsors, goldCapOf, goldIsFull, money, TIERS, tierPrice, type TierId } from "@/lib/admin-demo";

const REASONS = [
  {
    title: "Every fan in the stands sees it",
    body: "The listing sits in the program people already open for the roster, the score, and the schedule. It is on the phone in their hand, not on a stack of paper left on the bleachers.",
  },
  {
    title: "Contact and visit",
    body: "Gold and Silver can show a promo and a website. Fans contact the business through the booster club, or tap Visit to see the sample site. No app to install.",
  },
  {
    title: "Listings update all season",
    body: "Change the offer, the hours, or the photo without reprinting. The same listing can run from the first Friday to the last home game.",
  },
  {
    title: "It supports the boosters",
    body: "The school pays nothing. New digital placements support the booster club that sells them.",
  },
];

const FAN_SEES: Record<TierId, string> = {
  gold: "Top spot above the program, with your promo and a button",
  silver: "Promo card below the program",
  bronze: "Listed under Thanks to our sponsors, linked to your website",
};

export function SponsorPitch() {
  const { state } = useAdmin();
  const cap = goldCapOf(state);
  const goldFull = goldIsFull(state);
  const goldCount = fanGoldSponsors(state).length;

  return (
    <main id="content" className="pitch">
      <header className="pitch-hero">
        <p className="eyebrow">For local businesses</p>
        <h1>Be in the program every fan opens.</h1>
        <p className="lead">
          This is a sample for {state.branding.schoolName}, a fictional school. A real program works the same way: your listing sits with tonight’s roster.
        </p>
      </header>
      <ul className="pitch-list">
        {REASONS.map((reason) => (
          <li key={reason.title}>
            <h2>{reason.title}</h2>
            <p>{reason.body}</p>
          </li>
        ))}
      </ul>
      <section className="tier-pitch" aria-labelledby="tier-pitch-title">
        <h2 id="tier-pitch-title">Sponsor tiers</h2>
        <ul>
          {(Object.keys(TIERS) as TierId[]).map((tier) => {
            const description = state.sponsorTiers.descriptions[tier].trim();
            return (
              <li key={tier}>
                <p className="sp-tier-label">{TIERS[tier].label}</p>
                <p className="tier-price">{money(tierPrice(state, tier))} per season</p>
                {description ? <p>{description}</p> : null}
                <p className="tier-sees">{FAN_SEES[tier]}</p>
                {tier === "gold" ? (
                  <p className="tier-limit">
                    {cap === 1 ? "One Gold sponsor per season" : `Limited to ${cap} per season`}
                    {goldFull ? " Gold is full for this season." : goldCount > 0 ? ` ${goldCount} signed so far.` : ""}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
      <a className="button" href={SPONSOR_MAIL}>
        Become a sponsor
      </a>
      <p className="pitch-note">
        Email opens in your mail app with a note ready for your business name, sport, and contact. This page does not store messages.
      </p>
      <div className="pitch-links">
        <a href="/demo">Back to the sample program</a>
        <a href="/">Sixth Gear Sports</a>
      </div>
    </main>
  );
}
