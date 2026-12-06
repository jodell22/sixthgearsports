import type { Metadata } from "next";
import { AdCard } from "@/components/demo/AdCard";
import { SPONSOR_MAIL, SPONSORS } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Advertise in the game program",
  description:
    "Local businesses can advertise in a high-school digital game program. Fans see the ad in the stands, can tap to call or visit, and 70% of ad revenue goes to the booster club. From $200 per season.",
  alternates: { canonical: "/demo/sponsors" },
};

const REASONS = [
  {
    title: "Every fan in the stands sees it",
    body: "The ad sits in the program people already open for the roster, the score, and the schedule. It is on the phone in their hand, not on a stack of paper left on the bleachers.",
  },
  {
    title: "Tap to call and tap to visit",
    body: "Each ad has a phone number and a website. A fan taps Call to dial, or Visit to open the business. No app to install.",
  },
  {
    title: "Ads update all season",
    body: "Change the offer, the hours, or the photo without reprinting. The same ad can run from the first Friday to the last home game.",
  },
  {
    title: "It supports the boosters",
    body: "The school pays nothing. 70% of ad revenue goes to the booster club. Sixth Gear Sports keeps 30%.",
  },
];

export default function SponsorPitchPage() {
  return (
    <main id="content" className="pitch">
      <p className="eyebrow">For local businesses</p>
      <h1>Be in the program every fan opens.</h1>
      <p className="lead">
        This is a sample for Riverside High, a fictional school. A real program works the same way: your ad is next to tonight’s roster.
      </p>
      <ul className="pitch-list">
        {REASONS.map((reason) => (
          <li key={reason.title}>
            <h2>{reason.title}</h2>
            <p>{reason.body}</p>
          </li>
        ))}
      </ul>
      <div className="price-callout">
        <strong>From $200 per season</strong>
        <p>An example ad price. The school or booster club sets the actual price.</p>
        <p>Multi-sport bundles (e.g. football + basketball) available at a discount — ask us.</p>
      </div>
      <h2 className="pitch-sample-title">What fans see</h2>
      {SPONSORS[0] ? (
        <div className="pitch-sample">
          <AdCard sponsor={SPONSORS[0]} />
        </div>
      ) : null}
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
