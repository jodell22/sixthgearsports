"use client";

import { cardTeamName, type BrandingState } from "@/lib/branding";
import { type Player } from "@/lib/demo-data";
import { PlayerPhoto } from "@/components/demo/PlayerPhoto";
import { LogoWatermark, SchoolLogo } from "@/components/demo/SchoolLogo";

export function MiniIdCard({
  branding,
  player,
  teamName,
  visitor = false,
}: {
  branding: BrandingState;
  player: Player;
  teamName?: string;
  visitor?: boolean;
}) {
  const name = teamName ?? (visitor ? "Lincoln Valley Lions" : cardTeamName(branding));
  return (
    <article className={`id-mini${visitor ? " is-visitor" : ""}`}>
      <header className="id-mini-h">
        {visitor ? (
          <span className="id-mini-crest" aria-hidden="true">
            L
          </span>
        ) : (
          <SchoolLogo branding={branding} className="id-mini-logo" />
        )}
        <div>
          <small>Player card</small>
          <strong>{name}</strong>
        </div>
        <span className="id-mini-season">Fall 2026</span>
      </header>
      <div className="id-mini-b">
        {visitor ? null : <LogoWatermark branding={branding} className="id-mini-wm" />}
        <PlayerPhoto player={player} />
        <span className="roster-num">{player.number}</span>
        <span className="roster-name">
          {player.name}
          <span>{player.classYear ?? ""}</span>
          {player.extra ? <span className="roster-extra">{player.extra}</span> : null}
        </span>
        <span className="roster-pos">{player.position}</span>
      </div>
    </article>
  );
}
