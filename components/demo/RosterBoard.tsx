"use client";

import { useState } from "react";
import { CLASS_YEAR_LABEL, type Player } from "@/lib/demo-data";
import { PlayerPhoto } from "@/components/demo/PlayerPhoto";

export function RosterBoard({
  home,
  away,
}: {
  home: Player[];
  away: Player[];
}) {
  const [side, setSide] = useState<"home" | "away">("home");
  const players = side === "home" ? home : away;
  const label = side === "home" ? "Riverside High Hawks" : "Lincoln Valley Lions";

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
      <ul className="roster-list">
        {players.map((player) => (
          <li key={`${side}-${player.number}`}>
            <PlayerPhoto player={player} team={side} />
            <span className="roster-num">{player.number}</span>
            <span className="roster-name">
              {player.name}
              <span className="roster-year" title={CLASS_YEAR_LABEL[player.classYear]}>
                {player.classYear}
              </span>
            </span>
            <span className="roster-pos">{player.position}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
