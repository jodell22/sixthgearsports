"use client";

import { useEffect, useRef, useState } from "react";
import { playerInitials, type Player } from "@/lib/demo-data";

const PHOTO_SIZE = 48;

export function PlayerPhoto({
  player,
}: {
  player: Player;
  team?: "home" | "away";
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const alt = `${player.name}, sample player`;
  const showPhoto = Boolean(player.photo) && failedSrc !== player.photo;

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailedSrc(player.photo ?? null);
    }
  }, [player.photo]);

  if (showPhoto && player.photo) {
    return (
      <span className="roster-photo">
        <img
          ref={imgRef}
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
    <span className="roster-photo roster-photo-fallback" aria-hidden="true">
      <span>{playerInitials(player.name)}</span>
    </span>
  );
}
