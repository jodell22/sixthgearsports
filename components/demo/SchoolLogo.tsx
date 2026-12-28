"use client";

import { useEffect, useRef, useState } from "react";
import {
  averageVisibleLuminance,
  contrastFromLuminance,
  logoSrc,
  luminanceFromRgb,
  parseCssRgb,
  relativeLuminance,
  schoolInitials,
  type BrandingState,
} from "@/lib/branding";

const CREAM_PLATE = "#E3DCCB";
const CREAM_PLATE_LUM = relativeLuminance(CREAM_PLATE);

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

function surfaceLuminance(node: HTMLElement | null): number {
  let current = node;
  while (current) {
    const parsed = parseCssRgb(getComputedStyle(current).backgroundColor);
    if (parsed && parsed.a >= 0.5) return luminanceFromRgb(parsed.r, parsed.g, parsed.b);
    current = current.parentElement;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? relativeLuminance("#121820") : 1;
}

function plateForLogo(logoLum: number, surfaceLum: number): "none" | "cream" | "dark" {
  const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (dark) return logoLum > CREAM_PLATE_LUM ? "none" : "cream";
  if (logoLum > surfaceLum || contrastFromLuminance(logoLum, surfaceLum) < 3) return "dark";
  return "none";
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
  const [plate, setPlate] = useState<"none" | "cream" | "dark">("none");
  const imgRef = useRef<HTMLImageElement>(null);
  const uploaded = Boolean(branding.logoDataUrl);

  useEffect(() => {
    setFailedSrc(null);
    setPlate("none");
  }, [src]);

  useEffect(() => {
    if (!src || !uploaded || failedSrc === src) return;
    let cancelled = false;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const apply = (logoLum: number | null) => {
      if (cancelled || logoLum === null) return;
      const surface = surfaceLuminance(imgRef.current?.parentElement ?? imgRef.current);
      setPlate(plateForLogo(logoLum, surface));
    };

    const sample = () => {
      const img = imgRef.current;
      if (img?.complete && img.naturalWidth > 0) {
        apply(averageVisibleLuminance(img));
        return;
      }
      const probe = new Image();
      probe.onload = () => apply(averageVisibleLuminance(probe));
      probe.src = src;
    };

    sample();
    media.addEventListener("change", sample);
    return () => {
      cancelled = true;
      media.removeEventListener("change", sample);
    };
  }, [src, uploaded, failedSrc]);

  if (!src || failedSrc === src) {
    return <InitialsShield branding={branding} className={className} title={title} />;
  }
  const plateClass = plate === "cream" ? " logo-plate-cream" : plate === "dark" ? " logo-plate-dark" : "";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      className={uploaded ? `${className ?? ""} is-uploaded-logo${plateClass}`.trim() : className}
      src={src}
      alt={title ?? ""}
      style={{ objectFit: fit }}
      onLoad={() => {
        if (!uploaded || !imgRef.current) return;
        const logoLum = averageVisibleLuminance(imgRef.current);
        if (logoLum === null) return;
        setPlate(plateForLogo(logoLum, surfaceLuminance(imgRef.current.parentElement)));
      }}
      onError={() => setFailedSrc(src)}
    />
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
