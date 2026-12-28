/**
 * School branding for the Sixth Gear demo.
 * Stored in the browser with the rest of the demo state. Nothing is sent to a server.
 */

export type LogoFit = "fit" | "fill";

export type BrandingState = {
  schoolName: string;
  mascot: string;
  primary: string;
  accent: string;
  /** null = default Riverside crest; "" = removed (initials shield); otherwise a data URL. */
  logoDataUrl: string | null;
  logoFileName: string;
  logoFit: LogoFit;
};

export const DEFAULT_BRANDING: BrandingState = {
  schoolName: "Riverside High",
  mascot: "Hawks",
  primary: "#1B3653",
  accent: "#C4A25A",
  logoDataUrl: null,
  logoFileName: "riverside-hawks-crest.svg",
  logoFit: "fit",
};

export const DEFAULT_CREST_SRC = "/demo/riverside-crest.svg";

export const PRIMARY_PRESETS = [
  { name: "navy", hex: "#1B3653" },
  { name: "green", hex: "#1F5A3A" },
  { name: "burgundy", hex: "#6E2A1F" },
  { name: "purple", hex: "#3B2A5C" },
  { name: "ink", hex: "#0B1220" },
] as const;

export const ACCENT_PRESETS = [
  { name: "gold", hex: "#C4A25A" },
  { name: "white", hex: "#FFFFFF" },
  { name: "light gray", hex: "#D9D9D9" },
  { name: "orange", hex: "#E07A2F" },
  { name: "green", hex: "#2F6B3F" },
] as const;

const INK = "#0B1220";
const WHITE = "#FFFFFF";

export function normalizeHex(raw: string): string | null {
  const value = raw.trim();
  const short = /^#([0-9a-fA-F]{3})$/.exec(value);
  if (short) {
    const [r, g, b] = short[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const full = /^#([0-9a-fA-F]{6})$/.exec(value);
  if (full) return `#${full[1]}`.toUpperCase();
  return null;
}

function channel(hex: string, i: number): number {
  return parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
}

function linear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const n = normalizeHex(hex);
  if (!n) return 0;
  const r = linear(channel(n, 0));
  const g = linear(channel(n, 1));
  const b = linear(channel(n, 2));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function formatRatio(n: number): string {
  return `${n.toFixed(1)}:1`;
}

export function pickOnColor(bg: string): { color: string; ratio: number; label: "White" | "Dark" } {
  const white = contrastRatio(WHITE, bg);
  const ink = contrastRatio(INK, bg);
  if (white >= ink) return { color: WHITE, ratio: white, label: "White" };
  return { color: INK, ratio: ink, label: "Dark" };
}

export type ContrastRow = {
  id: string;
  title: string;
  detail: string;
  result: string;
  ok: boolean;
  blocking: boolean;
};

export type BrandTokens = {
  primary: string;
  accent: string;
  onPrimary: string;
  onAccent: string;
  ringEdge: string;
  button: string;
  onButton: string;
  labelOnPrimary: string;
  primaryInk: string;
  accentInk: string;
  accentOnLight: string;
  tint: string;
  tint2: string;
  line: string;
  edgeStrong: string;
  heroMuted: string;
  buttonLight: boolean;
  headerReadable: boolean;
  buttonReadable: boolean;
  labelsReadable: boolean;
  ringsNeedEdge: boolean;
  rows: ContrastRow[];
  summary: string;
  canSave: boolean;
};

function rgb(hex: string): [number, number, number] {
  const n = normalizeHex(hex) ?? "#000000";
  return [parseInt(n.slice(1, 3), 16), parseInt(n.slice(3, 5), 16), parseInt(n.slice(5, 7), 16)];
}

function toHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** Mix `from` toward `toward`. `amount` is the share of `toward` (0–1). */
export function mixHex(from: string, toward: string, amount: number): string {
  const a = rgb(from);
  const b = rgb(toward);
  return toHex(a[0] + (b[0] - a[0]) * amount, a[1] + (b[1] - a[1]) * amount, a[2] + (b[2] - a[2]) * amount);
}

/** Darken toward black in 2% steps of the original color until `ok` passes. */
function darkenUntil(hex: string, ok: (color: string) => boolean): string {
  const start = normalizeHex(hex) ?? hex;
  if (ok(start)) return start;
  let current = start;
  for (let step = 1; step <= 50; step++) {
    current = mixHex(start, "#000000", step * 0.02);
    if (ok(current)) return current;
  }
  return current;
}

function overlay(fg: string, bg: string, opacity: number): string {
  return mixHex(bg, fg, opacity);
}

export function brandTokens(primaryRaw: string, accentRaw: string): BrandTokens {
  const primary = normalizeHex(primaryRaw) ?? DEFAULT_BRANDING.primary;
  const accent = normalizeHex(accentRaw) ?? DEFAULT_BRANDING.accent;
  const onPrimaryPick = pickOnColor(primary);
  const onAccentPick = pickOnColor(accent);
  const headerReadable = onPrimaryPick.ratio >= 4.5;
  const accentTextReadable = onAccentPick.ratio >= 4.5;
  const accentOnPrimary = contrastRatio(accent, primary);
  const labelsReadable = accentOnPrimary >= 4.5;
  const accentOnWhite = contrastRatio(accent, WHITE);
  const ringsNeedEdge = accentOnWhite < 3;
  const button = ringsNeedEdge ? primary : accent;
  const onButtonPick = ringsNeedEdge ? onPrimaryPick : onAccentPick;
  const buttonReadable = ringsNeedEdge ? headerReadable : accentTextReadable;

  const rows: ContrastRow[] = [
    {
      id: "header",
      title: "Header text on primary",
      detail: headerReadable
        ? `${onPrimaryPick.label} text chosen automatically · ${formatRatio(onPrimaryPick.ratio)}`
        : "This primary color is hard to read with white or dark text. Pick a darker or lighter shade.",
      result: headerReadable ? "✓ Easy to read" : "! Needs a fix",
      ok: headerReadable,
      blocking: !headerReadable,
    },
    {
      id: "button",
      title: ringsNeedEdge ? "Button text on primary" : "Button text on accent",
      detail: buttonReadable
        ? `${onButtonPick.label} text on ${ringsNeedEdge ? "primary" : "accent"} · ${formatRatio(onButtonPick.ratio)}`
        : ringsNeedEdge
          ? "This primary color is hard to read with white or dark text. Pick a darker or lighter shade."
          : "This accent color is hard to read with white or dark text. Pick a darker or lighter shade.",
      result: buttonReadable ? "✓ Easy to read" : "! Needs a fix",
      ok: buttonReadable,
      blocking: !buttonReadable,
    },
    {
      id: "labels",
      title: "Accent labels on primary",
      detail: labelsReadable
        ? `Season and eyebrow text on the header band · ${formatRatio(accentOnPrimary)}`
        : "Accent is hard to read on primary, so labels use the header text color.",
      result: labelsReadable ? "✓ Easy to read" : "✓ Labels switched",
      ok: true,
      blocking: false,
    },
    {
      id: "rings",
      title: "Accent rings on white",
      detail: ringsNeedEdge
        ? `Accent ring is light on white (${formatRatio(accentOnWhite)}), so rings get a thin primary edge`
        : `Accent ring on white · ${formatRatio(accentOnWhite)}`,
      result: ringsNeedEdge ? "✓ Edge added" : "✓ Easy to read",
      ok: true,
      blocking: false,
    },
  ];

  const blocking = rows.filter((r) => r.blocking).length;
  const tint = mixHex(primary, WHITE, 0.93);
  const tint2 = mixHex(primary, WHITE, 0.86);
  const line = mixHex(primary, WHITE, 0.82);
  const canvas = "#F3F4F6";
  const cream2 = "#EFECE3";
  const readableOnLight = (color: string) =>
    contrastRatio(color, WHITE) >= 4.5 && contrastRatio(color, canvas) >= 4.5 && contrastRatio(color, cream2) >= 4.5;
  const primaryInk = darkenUntil(primary, readableOnLight);
  const accentInk = darkenUntil(accent, (color) => contrastRatio(color, WHITE) >= 4.5);
  const darkenedAccent = darkenUntil(accent, readableOnLight);
  const accentOnLight = readableOnLight(darkenedAccent) ? darkenedAccent : primaryInk;
  const ringEdge = ringsNeedEdge ? primary : "transparent";
  const edgeStrong = ringsNeedEdge ? darkenUntil(primary, (color) => contrastRatio(color, WHITE) >= 3) : "transparent";
  const mutedBlend = overlay(onPrimaryPick.color, primary, 0.88);
  const heroMuted = contrastRatio(mutedBlend, primary) >= 4.5 ? mutedBlend : onPrimaryPick.color;
  const buttonLight = contrastRatio(button, WHITE) < 3;
  return {
    primary,
    accent,
    onPrimary: onPrimaryPick.color,
    onAccent: onAccentPick.color,
    ringEdge,
    button,
    onButton: onButtonPick.color,
    labelOnPrimary: labelsReadable ? accent : onPrimaryPick.color,
    primaryInk,
    accentInk,
    accentOnLight,
    tint,
    tint2,
    line,
    edgeStrong,
    heroMuted,
    buttonLight,
    headerReadable,
    buttonReadable,
    labelsReadable,
    ringsNeedEdge,
    rows,
    summary: blocking === 0 ? "All combinations readable" : blocking === 1 ? "1 combination needs a fix" : `${blocking} combinations need a fix`,
    canSave: blocking === 0,
  };
}

export function schoolInitials(schoolName: string, mascot: string): string {
  const school = schoolName.trim();
  const team = mascot.trim();
  const a = school[0] ?? "";
  const b = team[0] ?? school.split(/\s+/)[1]?.[0] ?? "";
  return `${a}${b}`.toUpperCase() || "S";
}

export function cardTeamName(branding: BrandingState): string {
  const school = branding.schoolName.trim().replace(/\s+High$/i, "").trim() || branding.schoolName.trim();
  return `${school} ${branding.mascot.trim()}`.trim();
}

export function adminHeaderName(branding: BrandingState): string {
  return `${branding.schoolName.trim()} ${branding.mascot.trim()}`.trim();
}

export function isSafeLogoDataUrl(value: string): boolean {
  if (/["\\\s]/.test(value)) return false;
  return /^data:image\/(?:png|jpeg|webp|svg\+xml)(?:;charset=utf-8)?(?:;base64)?,[A-Za-z0-9+/=%._~!'()*-]+$/.test(value);
}

export function logoSrc(branding: BrandingState): string | null {
  if (branding.logoDataUrl === "") return null;
  if (branding.logoDataUrl) return isSafeLogoDataUrl(branding.logoDataUrl) ? branding.logoDataUrl : null;
  return DEFAULT_CREST_SRC;
}

export function normalizeBranding(value: BrandingState): BrandingState {
  if (value.logoDataUrl === null || value.logoDataUrl === "" || isSafeLogoDataUrl(value.logoDataUrl)) return value;
  return { ...value, logoDataUrl: "", logoFileName: "" };
}

export function applyBrandTokens(target: HTMLElement, branding: BrandingState) {
  const tokens = brandTokens(branding.primary, branding.accent);
  target.style.setProperty("--brand-primary", tokens.primary);
  target.style.setProperty("--brand-accent", tokens.accent);
  target.style.setProperty("--on-primary", tokens.onPrimary);
  target.style.setProperty("--on-accent", tokens.onAccent);
  target.style.setProperty("--brand-ring-edge", tokens.ringEdge);
  target.style.setProperty("--brand-button", tokens.button);
  target.style.setProperty("--on-brand-button", tokens.onButton);
  target.style.setProperty("--brand-label", tokens.labelOnPrimary);
  target.style.setProperty("--brand-primary-ink", tokens.primaryInk);
  target.style.setProperty("--brand-accent-ink", tokens.accentInk);
  target.style.setProperty("--brand-accent-on-light", tokens.accentOnLight);
  target.style.setProperty("--brand-tint", tokens.tint);
  target.style.setProperty("--brand-tint-2", tokens.tint2);
  target.style.setProperty("--brand-line", tokens.line);
  target.style.setProperty("--brand-edge-strong", tokens.edgeStrong);
  target.style.setProperty("--brand-hero-muted", tokens.heroMuted);
  target.style.setProperty("--brand-button-edge", tokens.buttonLight ? tokens.edgeStrong === "transparent" ? tokens.primaryInk : tokens.edgeStrong : "transparent");
  target.style.setProperty("--brand-school", branding.schoolName);
  target.style.setProperty("--brand-mascot", branding.mascot);
}

const BLOCKED_SVG_TAGS = new Set(["script", "foreignobject", "iframe", "object", "embed", "link", "meta", "use", "image", "animate", "set"]);

function scrubSvgElement(node: Element) {
  for (const child of [...node.children]) {
    if (BLOCKED_SVG_TAGS.has(child.tagName.toLowerCase())) {
      child.remove();
      continue;
    }
    scrubSvgElement(child);
  }
  for (const attr of [...node.attributes]) {
    const name = attr.name.toLowerCase();
    const value = attr.value.trim();
    if (name.startsWith("on") || name === "style" && /url\s*\(|javascript:/i.test(value)) {
      node.removeAttribute(attr.name);
      continue;
    }
    if ((name === "href" || name === "xlink:href" || name === "src") && !value.startsWith("#")) {
      node.removeAttribute(attr.name);
    }
  }
}

export function sanitizeSvg(raw: string): string | null {
  const trimmed = raw.trim();
  if (!/<svg[\s>]/i.test(trimmed)) return null;
  if (typeof DOMParser === "undefined") return null;
  const doc = new DOMParser().parseFromString(trimmed, "image/svg+xml");
  if (doc.querySelector("parsererror")) return null;
  const svg = doc.documentElement;
  if (!svg || svg.tagName.toLowerCase() !== "svg") return null;
  scrubSvgElement(svg);
  if (svg.querySelector("script, foreignObject, iframe, object, embed")) return null;
  return svg.outerHTML;
}

export function isBranding(value: unknown): value is BrandingState {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.schoolName === "string" &&
    typeof v.mascot === "string" &&
    typeof v.primary === "string" &&
    typeof v.accent === "string" &&
    (v.logoDataUrl === null || v.logoDataUrl === "" || (typeof v.logoDataUrl === "string" && isSafeLogoDataUrl(v.logoDataUrl))) &&
    typeof v.logoFileName === "string" &&
    (v.logoFit === "fit" || v.logoFit === "fill")
  );
}

export function isSvgLogoDataUrl(value: string): boolean {
  return /^data:image\/svg\+xml/i.test(value);
}

export function rasterizeLogo(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof Image === "undefined") {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || 512;
      const height = img.naturalHeight || 512;
      if (!img.naturalWidth || !img.naturalHeight) {
        resolve(null);
        return;
      }
      const scale = Math.min(1, 512 / Math.max(width, height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
        resolve(canvas.toDataURL("image/webp", 0.86));
      } catch {
        resolve(canvas.toDataURL("image/png"));
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function decodeLogo(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof Image === "undefined") {
      resolve(false);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(Boolean(img.naturalWidth && img.naturalHeight));
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

/** Rasterize a saved SVG logo, or drop a data URL that will not decode. */
export async function prepareSavedLogo(branding: BrandingState): Promise<BrandingState> {
  const src = branding.logoDataUrl;
  if (!src) return branding;
  if (isSvgLogoDataUrl(src)) {
    const raster = await rasterizeLogo(src);
    if (!raster || !isSafeLogoDataUrl(raster)) return { ...branding, logoDataUrl: "", logoFileName: "" };
    return { ...branding, logoDataUrl: raster, logoFileName: branding.logoFileName.replace(/\.svg$/i, ".webp") || "logo.webp" };
  }
  const ok = await decodeLogo(src);
  if (!ok) return { ...branding, logoDataUrl: "", logoFileName: "" };
  return branding;
}

export function brandingEquals(a: BrandingState, b: BrandingState): boolean {
  return (
    a.schoolName === b.schoolName &&
    a.mascot === b.mascot &&
    a.primary === b.primary &&
    a.accent === b.accent &&
    a.logoDataUrl === b.logoDataUrl &&
    a.logoFileName === b.logoFileName &&
    a.logoFit === b.logoFit
  );
}
