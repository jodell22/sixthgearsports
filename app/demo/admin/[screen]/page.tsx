import Link from "next/link";
import { notFound } from "next/navigation";

const LATER: Record<string, { title: string; text: string }> = {
  rosters: {
    title: "Rosters & schedules",
    text: "The school reviews pre-filled roster and schedule entries here: approve, edit or flag each one, with a view of what changed since the last import.",
  },
  removals: {
    title: "Removal requests",
    text: "Parent removal requests land here. Approve hides the player from the public roster; decline asks for more info.",
  },
  tiers: {
    title: "Sponsor tiers",
    text: "Tiers by level (Varsity, JV, Freshman or all) with placement slots per tier. Tier names and amounts will be set with each school.",
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(LATER).map((screen) => ({ screen }));
}

export default async function LaterScreenPage({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  const info = LATER[screen];
  if (!info) notFound();
  return (
    <div className="a-later">
      <p className="a-eyebrow">/demo/admin · {info.title}</p>
      <h1>{info.title}</h1>
      <div className="a-note">
        <span className="a-preview">Preview</span> <b>Planned for the full launch.</b> {info.text}
      </div>
      <p>
        <Link className="a-btn pri" href="/demo/admin">
          Back to the overview
        </Link>
      </p>
    </div>
  );
}
