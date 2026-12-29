import type { Metadata } from "next";
import { SponsorInterestForm } from "@/components/SponsorInterestForm";
import { SPONSOR_INQUIRY_EMAIL } from "@/lib/sponsor-interest";

export const metadata: Metadata = {
  title: "Become a sponsor — Sixth Gear Sports",
  description:
    "Tell us about your business if you’d like to sponsor a school’s game-day program. The school’s athletic director or booster club will follow up.",
  alternates: { canonical: "/sponsor" },
};

export default function SponsorPage() {
  return (
    <main id="content" className="sponsor-page" tabIndex={-1}>
      <div className="wrap">
        <p className="eyebrow">Sponsors</p>
        <h1>Become a sponsor</h1>
        <p className="deck">
          If you’d like your business in a school’s game-day program, send a
          short note. The school’s athletic director or booster club will follow
          up.
        </p>
        <SponsorInterestForm />
        <p className="sponsor-fallback">
          You can also email{" "}
          <a href={`mailto:${SPONSOR_INQUIRY_EMAIL}`}>{SPONSOR_INQUIRY_EMAIL}</a>{" "}
          anytime.
        </p>
      </div>
    </main>
  );
}
