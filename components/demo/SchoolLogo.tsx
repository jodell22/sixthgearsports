"use client";

import { useEffect, useState } from "react";
import { logoSrc, schoolInitials, type BrandingState } from "@/lib/branding";

function InitialsShield({
  branding,
  className,
  title,
  watermark,
}: {
  branding: BrandingState;
  className?: string;
  title?: string;
  watermark?: boolean;
}) {
  return (
    <svg className={className} viewBox="0 0 64 78" aria-hidden={title ? undefined : true} role={title ? "img" : undefined} aria-label={title}>
      <path
        fill="var(--brand-primary)"
        stroke={watermark ? undefined : "var(--brand-accent)"}
        strokeWidth={watermark ? undefined : "3.25"}
        strokeLinejoin="round"
        d="M12 5.6h40c3.2 0 5.2 2.1 5.2 4.8v26.2c0 15.2-11.4 27.4-25.2 36.2C18.2 64 6.8 51.8 6.8 36.6V10.4c0-2.7 2-4.8 5.2-4.8z"
      />
      <text
        x="32"
        y="44"
        textAnchor="middle"
        fontFamily="Barlow Condensed, sans-serif"
        fontSize="22"
        fontWeight="700"
        fill={watermark ? "var(--brand-primary)" : "var(--on-primary)"}
      >
        {schoolInitials(branding.schoolName, branding.mascot)}
      </text>
    </svg>
  );
}

export function SchoolLogo({
  branding,
  className,
  title,
}: {
  branding: BrandingState;
  className?: string;
  title?: string;
}) {
  const src = logoSrc(branding);
  const fit = branding.logoFit === "fill" ? "cover" : "contain";
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [src]);

  if (!src || failedSrc === src) {
    return <InitialsShield branding={branding} className={className} title={title} />;
  }
  const uploaded = Boolean(branding.logoDataUrl);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={uploaded ? `${className ?? ""} is-uploaded-logo`.trim() : className} src={src} alt={title ?? ""} style={{ objectFit: fit }} onError={() => setFailedSrc(src)} />
  );
}

export function LogoWatermark({ branding, className }: { branding: BrandingState; className?: string }) {
  const src = logoSrc(branding);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    setFailedSrc(null);
    if (!src) return;
    const img = new Image();
    img.onerror = () => setFailedSrc(src);
    img.src = src;
  }, [src]);

  if (!src || failedSrc === src) {
    return <InitialsShield branding={branding} className={className} watermark />;
  }
  return <span className={className} aria-hidden="true" style={{ ["--wm-src" as string]: `url("${src}")` }} />;
}
