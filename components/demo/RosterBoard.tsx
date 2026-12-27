"use client";

import { useState } from "react";
import { gradeLabel, type Player } from "@/lib/demo-data";
import { MiniIdCard } from "@/components/demo/MiniIdCard";
import { useAdmin } from "@/components/admin/AdminProvider";

export function RosterBoard({
  home,
  away,
}: {
  home: Player[];
  away: Player[];
}) {
  const { state } = useAdmin();
  const [side, setSide] = useState<"home" | "away">("home");
  const players = side === "home" ? home : away;
  const label = side === "home" ? `${state.branding.schoolName} ${state.branding.mascot}` : "Lincoln Valley Lions";

  return (
    <div>
      <div className="roster-switch" role="tablist" aria-label="Team roster">
        <button
          type="button"
          role="tab"
          aria-selected={side === "home"}
          onClick={() => setSide("home")}
        >
          Home
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={side === "away"}
          onClick={() => setSide("away")}
        >
          Visitors
        </button>
      </div>
      <p className="roster-team">{label}</p>
      <ul className="roster-cards">
        {players.map((player) => (
          <li key={`${side}-${player.number}`}>
            <MiniIdCard
              branding={state.branding}
              visitor={side === "away"}
              teamName={label}
              player={{ ...player, classYear: player.classYear ?? gradeLabel(player.grade) }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
