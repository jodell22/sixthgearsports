"use client";

import { useState } from "react";
import { playerInitials, type Player } from "@/lib/demo-data";

const PHOTO_SIZE = 48;

export function PlayerPhoto({
  player,
  team,
}: {
  player: Player;
  team: "home" | "away";
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const alt = `${player.name}, sample player`;
  const showPhoto = Boolean(player.photo) && failedSrc !== player.photo;

  if (showPhoto && player.photo) {
    return (
      <span className="roster-photo">
        {/* next.config sets images.unoptimized; a plain img keeps static export simple. */}
        <img
          src={player.photo}
          alt={alt}
          width={PHOTO_SIZE}
          height={PHOTO_SIZE}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(player.photo ?? null)}
        />
      </span>
    );
  }

  return (
    <span
      className={`roster-photo roster-photo-fallback roster-photo-fallback--${team}`}
      role="img"
      aria-label={alt}
    >
      <span aria-hidden="true">{playerInitials(player.name)}</span>
    </span>
  );
}
