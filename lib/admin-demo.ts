/**
 * Sample admin demo: fictional data, pure helpers and the reducer.
 * Front end only. State lives in the browser (localStorage) and nothing is sent anywhere.
 * Every name and dollar amount here is fictional. Tier names, ad-policy wording and payout dates are placeholders.
 */

import {
  DEFAULT_CLAIM_OWNER,
  isProspectCategory,
  isProspectStatus,
  seedProspects,
  type Prospect,
  type ProspectOwner,
  type ProspectStatus,
} from "./prospects";
import { isGameDayAction, normalizePlayer, reduceGameDay, seedGameDay, type GameDayAction, type GameDayState, type InfoCard, type RosterPlayer } from "./game-day";
import { DEFAULT_BRANDING, isBranding, normalizeBranding, type BrandingState } from "./branding";

export const STORAGE_KEY = "sgs-admin-demo:v5";
export const LEGACY_STORAGE_KEYS = ["sgs-admin-demo:v1", "sgs-admin-demo:v2", "sgs-admin-demo:v3", "sgs-admin-demo:v4"];

/** The demo's fixed "today": the Week 3 "Tonight" game in the sample program. */
export const TODAY = "2026-09-18";

export type RoleId = "school" | "boosters" | "cheer" | "sixthgear";
export type GroupId = "boosters" | "cheer";
export type TierId = "gold" | "silver" | "bronze";
export type LevelId = "varsity" | "jv" | "freshman" | "all";
export type Decision = "waiting" | "approved" | "declined";
export type ClaimStatus = "claimed" | "pitched" | "landed" | "released";
export type PayoutStatus = "pending" | "scheduled" | "paid";

export const ROLES: { id: RoleId; label: string }[] = [
  { id: "school", label: "School" },
  { id: "boosters", label: "Booster club" },
  { id: "cheer", label: "Cheer" },
  { id: "sixthgear", label: "Sixth Gear" },
];

export const GROUPS: Record<GroupId, { short: string; long: string }> = {
  boosters: { short: "Boosters", long: "Booster club" },
  cheer: { short: "Cheer", long: "Cheer" },
};

/** Placeholder tier names and sample deal sizes. */
export const TIERS: Record<TierId, { label: string; amount: number }> = {
  gold: { label: "Gold", amount: 1600 },
  silver: { label: "Silver", amount: 800 },
  bronze: { label: "Bronze", amount: 400 },
};

export type SponsorTiersState = {
  prices: { gold: number; silver: number; bronze: number };
  goldCap: number;
  descriptions: { gold: string; silver: string; bronze: string };
};

export const DEFAULT_SPONSOR_TIERS: SponsorTiersState = {
  prices: { gold: TIERS.gold.amount, silver: TIERS.silver.amount, bronze: TIERS.bronze.amount },
  goldCap: 3,
  descriptions: { gold: "", silver: "", bronze: "" },
};

export const GOLD_CAP_MIN = 1;
export const GOLD_CAP_MAX = 6;
export const TIER_DESCRIPTION_MAX = 60;
export const PROMO_LINE_MAX = 80;
export const CTA_LABEL_MAX = 24;

export const LEVELS: Record<LevelId, { label: string; long: string }> = {
  varsity: { label: "Varsity", long: "Varsity" },
  jv: { label: "JV", long: "JV" },
  freshman: { label: "Freshman", long: "Freshman" },
  all: { label: "All", long: "All levels" },
};

/** Placeholder ad-policy checklist wording. The real list still needs confirming. */
export const AD_CHECKS = [
  "No alcohol, tobacco, vaping",
  "No gambling",
  "Truthful offer and contact",
  "OK for a student audience",
  "Meets Riverside High\u2019s own rules",
];

export const CLAIM_DAYS = 30;
export const GROUP_SHARE = 0.7;
export const EXPIRING_SOON_DAYS = 7;
/** Placeholder payout dates. */
export const SCHEDULED_PAYOUT_DATE = "2026-10-15";

// ---------- dates (ISO yyyy-mm-dd, all arithmetic in UTC) ----------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toUtc(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(iso: string, days: number): string {
  return new Date(toUtc(iso) + days * 86_400_000).toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((toUtc(toIso) - toUtc(fromIso)) / 86_400_000);
}

export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const wd = WEEKDAYS[new Date(toUtc(iso)).getUTCDay()];
  return `${wd} ${MONTHS[m - 1]} ${d}, ${y}`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export function money(n: number): string {
  return "$" + n.toLocaleString("en-US");
}

// ---------- seed data ----------

export type SponsorInfo = {
  id: string;
  name: string;
  received: string;
  /** Who a sponsor waits on, shown on the overview (inferred for the demo). */
  waitingOn: string;
  /** Overview sort order. Lower is more urgent. */
  rank: number;
  category?: string;
  notes?: string;
  prospectId?: string;
  /** Sample fields the business submitted with its interest. Missing fields stay off the fan card. */
  tagline?: string;
  offer?: string;
  site?: string;
  /** Short promo line for Gold and Silver. Falls back to tagline, then offer. */
  promoLine?: string;
  /** Gold CTA button text. Default "Visit {siteLabel or name}". */
  ctaLabel?: string;
};

export const SPONSOR_INFO: SponsorInfo[] = [
  { id: "summit", name: "Summit Hardware", received: "2026-09-16", waitingOn: "Sixth Gear", rank: 10, tagline: "Hardware for the Friday fix-it list.", offer: "Show this screen for 10% off team paint.", site: "summithardware.com" },
  { id: "maple", name: "Maple Street Bakery", received: "2026-09-17", waitingOn: "Booster club", rank: 50, tagline: "Cookies for the ride home.", offer: "Show this screen for a free cookie with any dozen.", site: "maplestreetbakery.com" },
  { id: "canyon", name: "Canyon Creek Outfitters", received: "2026-09-15", waitingOn: "School", rank: 60, tagline: "Trail gear for the week after the game.", offer: "Show this screen for $15 off a day pack." },
  { id: "lakeside", name: "Lakeside Physical Therapy", received: "2026-09-14", waitingOn: "School", rank: 70, tagline: "Sports rehab close to campus.", site: "lakesidept.com" },
  { id: "pioneer", name: "Pioneer Feed & Supply", received: "2026-09-12", waitingOn: "Sixth Gear", rank: 80, offer: "Show this screen for a free sample bag of dog treats." },
  { id: "northline", name: "Northline Sporting Goods", received: "2026-09-02", waitingOn: "", rank: 0, tagline: "Gear up for the Hawks.", offer: "Show this screen for $10 off a $50 purchase.", site: "northlinegear.com" },
  { id: "hawksnest", name: "Hawks Nest Credit Union", received: "2026-08-28", waitingOn: "", rank: 0, tagline: "A local credit union for the home side.", offer: "Show this screen to skip the new-member fee.", site: "hawksnestcu.com" },
  { id: "riverbend", name: "Riverbend Pizza", received: "2026-09-01", waitingOn: "", rank: 0, tagline: "Hot slices after the final whistle.", offer: "Show this screen for 10% off a large pizza.", site: "riverbendpizza.com" },
  { id: "hale", name: "Hale Auto Care", received: "2026-09-03", waitingOn: "", rank: 0, tagline: "Oil changes that finish before overtime.", offer: "Show this screen for $20 off an oil change.", site: "haleautocare.com" },
  { id: "brightsmile", name: "Bright Smile Dental", received: "2026-09-04", waitingOn: "", rank: 0, tagline: "Game-day grins, weekday checkups.", offer: "Show this screen for a free new-patient exam.", site: "brightsmile.com" },
  { id: "fieldstone", name: "Fieldstone Realty", received: "2026-09-08", waitingOn: "", rank: 0, tagline: "Find your next home field.", offer: "Show this screen for a free home-value estimate.", site: "fieldstone.com" },
  { id: "kickoff", name: "Kickoff Coffee", received: "2026-09-10", waitingOn: "", rank: 0, tagline: "Fuel for Friday night.", offer: "Show this screen for a free small coffee with any pastry.", site: "kickoffcoffee.com" },
  { id: "lantern", name: "Lantern Family Clinic", received: "2026-09-11", waitingOn: "", rank: 0, tagline: "Walk-in care after the game.", offer: "Show this screen for $15 off a sports physical.", site: "lanternclinic.com" },
  { id: "cedar", name: "Cedar Lounge & Tap", received: "2026-09-10", waitingOn: "", rank: 0 },
];

/** Businesses that can be claimed but are not in the sponsor queue. */
export const EXTRA_BUSINESSES: Record<string, string> = {
  riverside: "Riverside Tire & Lube",
  harbor: "Harbor Lights Insurance",
  oldmill: "Old Mill Diner",
};

export function sponsorCatalog(state: DemoState): SponsorInfo[] {
  return [...SPONSOR_INFO, ...state.prospectSponsors.filter((s) => s && typeof s.id === "string" && typeof s.name === "string")];
}

export function businessName(id: string, state?: DemoState): string {
  return (
    SPONSOR_INFO.find((s) => s.id === id)?.name ??
    state?.prospectSponsors.find((s) => s.id === id)?.name ??
    EXTRA_BUSINESSES[id] ??
    id
  );
}

export type SponsorState = {
  tier: TierId | null;
  level: LevelId;
  checks: boolean[];
  decision: Decision;
  decidedOn: string | null;
  /** Group confirmed by an admin in the checklist strip. */
  groupConfirmed: boolean;
  /** Who approved this sponsor. Null until approval. */
  approvedBy: RoleId | null;
  /** Checklist snapshot recorded at approval. */
  approvedChecks: boolean[] | null;
  /** Approval date. Golds and Silvers appear in the order they signed. */
  signedAt?: string | null;
};

const ALL_OK = [true, true, true, true, true];

function sp(tier: TierId | null, level: LevelId, decision: Decision, checks = ALL_OK, decidedOn: string | null = null): SponsorState {
  return {
    tier,
    level,
    checks: [...checks],
    decision,
    decidedOn,
    groupConfirmed: false,
    approvedBy: decision === "approved" ? "school" : null,
    approvedChecks: decision === "approved" ? [...checks] : null,
    signedAt: decision === "approved" ? decidedOn : null,
  };
}

export type Claim = {
  id: string; // business id
  group: GroupId;
  status: ClaimStatus;
  claimedOn: string;
  releasedOn: string | null;
};

export type Deal = {
  id: string; // sponsor id
  group: GroupId;
  landed: string;
};

export type PayoutState = { status: PayoutStatus; date: string | null };

export type ActivityItem = { text: string; when: string };

export type DemoState = {
  v: 4;
  role: RoleId;
  sponsors: Record<string, SponsorState>;
  claims: Claim[];
  payouts: Record<string, PayoutState>;
  activity: ActivityItem[];
  prospects: Record<string, Prospect>;
  /** Pending-sponsor drafts created when a prospect is marked onboarded. */
  prospectSponsors: SponsorInfo[];
  sponsorTiers: SponsorTiersState;
} & GameDayState;

export function seedState(): DemoState {
  return {
    v: 4,
    role: "sixthgear",
    sponsors: {
      summit: sp("gold", "varsity", "waiting", [true, true, true, true, false]),
      maple: sp("silver", "all", "waiting"),
      canyon: sp("bronze", "jv", "waiting"),
      lakeside: sp(null, "varsity", "waiting", [true, true, false, true, false]),
      pioneer: sp("bronze", "freshman", "waiting"),
      northline: sp("gold", "varsity", "approved", ALL_OK, "2026-09-05"),
      hawksnest: sp("gold", "all", "approved", ALL_OK, "2026-09-01"),
      riverbend: sp("silver", "varsity", "approved", ALL_OK, "2026-09-03"),
      hale: sp("silver", "varsity", "approved", ALL_OK, "2026-09-05"),
      brightsmile: sp("silver", "jv", "approved", ALL_OK, "2026-09-06"),
      fieldstone: sp("bronze", "freshman", "approved", ALL_OK, "2026-09-10"),
      kickoff: sp("bronze", "all", "approved", ALL_OK, "2026-09-17"),
      lantern: sp("bronze", "varsity", "approved", ALL_OK, "2026-09-14"),
      cedar: sp(null, "all", "declined", [false, true, true, false, false], "2026-09-11"),
    },
    claims: [
      { id: "riverside", group: "cheer", status: "pitched", claimedOn: "2026-08-21", releasedOn: null },
      { id: "canyon", group: "cheer", status: "claimed", claimedOn: "2026-08-25", releasedOn: null },
      { id: "summit", group: "boosters", status: "pitched", claimedOn: "2026-08-26", releasedOn: null },
      { id: "harbor", group: "boosters", status: "claimed", claimedOn: "2026-09-08", releasedOn: null },
      { id: "pioneer", group: "boosters", status: "landed", claimedOn: "2026-08-20", releasedOn: null },
      { id: "oldmill", group: "cheer", status: "released", claimedOn: "2026-08-10", releasedOn: "2026-09-09" },
    ],
    payouts: {
      northline: { status: "paid", date: "2026-09-18" },
      hawksnest: { status: "paid", date: "2026-09-18" },
      riverbend: { status: "scheduled", date: SCHEDULED_PAYOUT_DATE },
      hale: { status: "scheduled", date: SCHEDULED_PAYOUT_DATE },
      brightsmile: { status: "scheduled", date: SCHEDULED_PAYOUT_DATE },
      fieldstone: { status: "pending", date: null },
      kickoff: { status: "pending", date: null },
      lantern: { status: "pending", date: null },
    },
    activity: [
      { text: "Kickoff Coffee approved \u00b7 Bronze tier, All levels", when: "Yesterday" },
      { text: "Northline Sporting Goods landed by Boosters", when: "Sep 15" },
      { text: "Cheer claimed Riverside Tire & Lube", when: "Aug 21" },
    ],
    prospects: seedProspects(),
    prospectSponsors: [],
    sponsorTiers: {
      prices: { ...DEFAULT_SPONSOR_TIERS.prices },
      goldCap: DEFAULT_SPONSOR_TIERS.goldCap,
      descriptions: { ...DEFAULT_SPONSOR_TIERS.descriptions },
    },
    ...seedGameDay(),
  };
}

/** The eight deals that already landed before the demo started. */
export const SEED_DEALS: Deal[] = [
  { id: "northline", group: "boosters", landed: "2026-09-15" },
  { id: "hawksnest", group: "boosters", landed: "2026-09-04" },
  { id: "riverbend", group: "cheer", landed: "2026-09-09" },
  { id: "hale", group: "boosters", landed: "2026-09-11" },
  { id: "brightsmile", group: "cheer", landed: "2026-09-12" },
  { id: "fieldstone", group: "boosters", landed: "2026-09-16" },
  { id: "kickoff", group: "cheer", landed: "2026-09-17" },
  { id: "lantern", group: "boosters", landed: "2026-09-18" },
];

// ---------- derived values ----------

export function claimExpires(c: Claim): string {
  return addDays(c.claimedOn, CLAIM_DAYS);
}

export function claimDaysLeft(c: Claim): number {
  return daysBetween(TODAY, claimExpires(c));
}

export function isActiveClaim(c: Claim): boolean {
  return c.status === "claimed" || c.status === "pitched";
}

export function expiringClaims(state: DemoState): Claim[] {
  return state.claims.filter((c) => isActiveClaim(c) && claimDaysLeft(c) >= 0 && claimDaysLeft(c) <= EXPIRING_SOON_DAYS);
}

export function waitingSponsors(state: DemoState): SponsorInfo[] {
  return sponsorCatalog(state).filter((s) => state.sponsors[s.id]?.decision === "waiting");
}

export function claimFor(state: DemoState, businessId: string): Claim | undefined {
  return state.claims.find((c) => c.id === businessId);
}

/** The group tied to a sponsor: the holder of an active or landed claim. */
export function sponsorGroup(state: DemoState, id: string): { group: GroupId; status: ClaimStatus } | null {
  const c = claimFor(state, id);
  return c && c.status !== "released" ? { group: c.group, status: c.status } : null;
}

export function adChecksPassed(s: SponsorState): number {
  return s.checks.filter(Boolean).length;
}

export type DealRow = {
  id: string;
  name: string;
  tier: TierId;
  level: LevelId;
  group: GroupId;
  landed: string;
  amount: number;
  groupShare: number;
  sixthGearShare: number;
  status: PayoutStatus;
  payoutDate: string | null;
};

/**
 * Deals = the seeded ones plus any approved sponsor whose business claim is landed.
 * The full 70% is credited to the group that landed the sponsor.
 */
export function dealRows(state: DemoState): DealRow[] {
  const deals: Deal[] = [...SEED_DEALS];
  for (const c of state.claims) {
    const s = state.sponsors[c.id];
    if (c.status === "landed" && s && s.decision === "approved" && s.tier && !deals.some((d) => d.id === c.id)) {
      deals.push({ id: c.id, group: c.group, landed: TODAY });
    }
  }
  return deals.flatMap((d) => {
    const s = state.sponsors[d.id];
    if (!s || !s.tier) return [];
    const amount = tierPrice(state, s.tier);
    const groupShare = Math.round(amount * GROUP_SHARE);
    const p = state.payouts[d.id] ?? { status: "pending" as PayoutStatus, date: null };
    return [
      {
        id: d.id,
        name: businessName(d.id, state),
        tier: s.tier,
        level: s.level,
        group: d.group,
        landed: d.landed,
        amount,
        groupShare,
        sixthGearShare: amount - groupShare,
        status: p.status,
        payoutDate: p.date,
      },
    ];
  });
}

export function isPositiveWholeDollars(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function isGoldCap(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= GOLD_CAP_MIN && value <= GOLD_CAP_MAX;
}

export function tierPrice(state: DemoState, tier: TierId): number {
  const price = state.sponsorTiers?.prices?.[tier];
  return isPositiveWholeDollars(price) ? price : TIERS[tier].amount;
}

export function goldCapOf(state: DemoState): number {
  return isGoldCap(state.sponsorTiers?.goldCap) ? state.sponsorTiers.goldCap : DEFAULT_SPONSOR_TIERS.goldCap;
}

export function approvedGoldCount(state: DemoState): number {
  return Object.values(state.sponsors).filter((s) => s.decision === "approved" && s.tier === "gold").length;
}

export function goldSlotsLeft(state: DemoState): number {
  return Math.max(0, goldCapOf(state) - approvedGoldCount(state));
}

export function goldIsFull(state: DemoState): boolean {
  return approvedGoldCount(state) >= goldCapOf(state);
}

export function goldFullMessage(state: DemoState): string {
  const cap = goldCapOf(state);
  return `Gold is full (${cap} of ${cap}). Raise the limit in Sponsor tiers or move a Gold sponsor to another tier.`;
}

export function approvedGoldSponsors(state: DemoState): { id: string; info: SponsorInfo; sponsor: SponsorState }[] {
  return approvedSponsorsForTier(state, "gold");
}

/** Golds that fit the cap, in the same order the fan lockup uses. Extra Golds stay in storage. */
export function fanGoldSponsors(state: DemoState): { id: string; info: SponsorInfo; sponsor: SponsorState }[] {
  return approvedGoldSponsors(state).slice(0, goldCapOf(state));
}

export function overCapGoldSponsors(state: DemoState): { id: string; info: SponsorInfo; sponsor: SponsorState }[] {
  return approvedGoldSponsors(state).slice(goldCapOf(state));
}

export function goldCountLine(state: DemoState): string {
  const cap = goldCapOf(state);
  const count = approvedGoldCount(state);
  const shown = Math.min(count, cap);
  const left = Math.max(0, cap - shown);
  const over = Math.max(0, count - cap);
  if (over > 0) {
    return `Gold: ${shown} of ${cap} shown · ${over} over cap`;
  }
  if (cap === 1) {
    if (shown >= 1) {
      const gold = fanGoldSponsors(state)[0];
      const name = gold ? gold.info.name : "a sponsor";
      return `Gold: 0 of 1 left · Presented by ${name}`;
    }
    return "Gold: 1 of 1 left";
  }
  if (left === 0) return `Gold: 0 of ${cap} left · Gold is full`;
  return `Gold: ${left} of ${cap} left`;
}

export function fanTierOf(sponsor: SponsorState): TierId {
  return sponsor.tier ?? "bronze";
}

export function seedSponsorOrder(id: string, state: DemoState): number {
  const catalog = sponsorCatalog(state);
  const index = catalog.findIndex((s) => s.id === id);
  return index === -1 ? catalog.length : index;
}

export function signedSortKey(id: string, sponsor: SponsorState, state: DemoState): string {
  const signed = sponsor.signedAt || sponsor.decidedOn || "";
  return `${signed}|${String(seedSponsorOrder(id, state)).padStart(4, "0")}`;
}

export function approvedSponsorsForTier(state: DemoState, tier: TierId): { id: string; info: SponsorInfo; sponsor: SponsorState }[] {
  return sponsorCatalog(state)
    .filter((info) => {
      const sponsor = state.sponsors[info.id];
      return sponsor?.decision === "approved" && fanTierOf(sponsor) === tier;
    })
    .map((info) => ({ id: info.id, info, sponsor: state.sponsors[info.id] }))
    .sort((a, b) => signedSortKey(a.id, a.sponsor, state).localeCompare(signedSortKey(b.id, b.sponsor, state)));
}

export function promoLineFor(info: SponsorInfo, fallbackTagline?: string, fallbackOffer?: string): string {
  const line = (info.promoLine || info.tagline || fallbackTagline || info.offer || fallbackOffer || "").trim();
  return line.slice(0, PROMO_LINE_MAX);
}

export function siteLabelFor(info: SponsorInfo, fallbackSite?: string): string {
  return (info.site || fallbackSite || "").trim();
}

export function ctaLabelFor(info: SponsorInfo, fallbackSite?: string): string {
  const custom = info.ctaLabel?.trim();
  if (custom) return custom.slice(0, CTA_LABEL_MAX);
  const site = siteLabelFor(info, fallbackSite);
  return `Visit ${site || info.name}`.slice(0, CTA_LABEL_MAX);
}

export function sponsorTiersEqual(a: SponsorTiersState, b: SponsorTiersState): boolean {
  return (
    a.prices.gold === b.prices.gold &&
    a.prices.silver === b.prices.silver &&
    a.prices.bronze === b.prices.bronze &&
    a.goldCap === b.goldCap &&
    a.descriptions.gold === b.descriptions.gold &&
    a.descriptions.silver === b.descriptions.silver &&
    a.descriptions.bronze === b.descriptions.bronze
  );
}

export function wouldExceedGoldCap(state: DemoState, id: string, nextTier: TierId | null): boolean {
  if (nextTier !== "gold") return false;
  const current = state.sponsors[id];
  if (current?.decision === "approved" && current.tier === "gold") return false;
  if (current?.decision !== "approved" && current?.tier === "gold") {
    // Waiting Gold does not count until approval.
  }
  return approvedGoldCount(state) >= goldCapOf(state);
}

function readPrice(value: unknown, fallback: number): number {
  return isPositiveWholeDollars(value) ? value : fallback;
}

function readDescription(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.slice(0, TIER_DESCRIPTION_MAX);
}

export function normalizeSponsorTiers(value: unknown): SponsorTiersState {
  const raw = isRecord(value) ? value : {};
  const prices = isRecord(raw.prices) ? raw.prices : {};
  const descriptions = isRecord(raw.descriptions) ? raw.descriptions : {};
  return {
    prices: {
      gold: readPrice(prices.gold, DEFAULT_SPONSOR_TIERS.prices.gold),
      silver: readPrice(prices.silver, DEFAULT_SPONSOR_TIERS.prices.silver),
      bronze: readPrice(prices.bronze, DEFAULT_SPONSOR_TIERS.prices.bronze),
    },
    goldCap: isGoldCap(raw.goldCap) ? raw.goldCap : DEFAULT_SPONSOR_TIERS.goldCap,
    descriptions: {
      gold: readDescription(descriptions.gold),
      silver: readDescription(descriptions.silver),
      bronze: readDescription(descriptions.bronze),
    },
  };
}

// ---------- permissions ----------

export function isAdminRole(role: RoleId): boolean {
  return role === "school" || role === "sixthgear";
}

export function roleGroup(role: RoleId): GroupId | null {
  return role === "boosters" || role === "cheer" ? role : null;
}

export function canActOnClaim(role: RoleId, c: Claim): boolean {
  return isAdminRole(role) || roleGroup(role) === c.group;
}

/** School is read-only on prospecting. Sixth Gear can work the list for the demo. */
export function canWorkProspects(role: RoleId): boolean {
  return role !== "school";
}

export function canEditSchedule(role: RoleId): boolean {
  return role === "school" || role === "sixthgear";
}

export function canEditRosters(role: RoleId): boolean {
  return role === "school" || role === "boosters" || role === "sixthgear";
}

export function canEditBranding(role: RoleId): boolean {
  return role === "school" || role === "sixthgear";
}

export function canEditSponsorTiers(role: RoleId): boolean {
  return canEditBranding(role);
}

export function canEditConcessions(role: RoleId): boolean {
  return role === "school" || role === "boosters" || role === "sixthgear";
}

export function canEditGameDayInfo(role: RoleId): boolean {
  return role === "school" || role === "boosters" || role === "sixthgear";
}

export function canEditProspect(role: RoleId, prospect: Prospect): boolean {
  if (!canWorkProspects(role)) return false;
  if (role === "sixthgear") return true;
  const group = roleGroup(role);
  if (!group) return false;
  if (!prospect.owner) return true;
  return prospect.owner.group === group;
}

export function prospectLockReason(role: RoleId, prospect: Prospect): string | null {
  if (role === "school") return "The school view is read-only on prospecting. Switch to a selling group to work the call list.";
  if (canEditProspect(role, prospect)) return null;
  if (prospect.owner) {
    return `${GROUPS[prospect.owner.group].long} owns this prospect. The other selling group cannot take it over.`;
  }
  return "This prospect is locked for the current view.";
}

// ---------- reducer ----------

export type Action =
  | { type: "load"; state: DemoState }
  | { type: "reset" }
  | { type: "role"; role: RoleId }
  | { type: "tier"; id: string; tier: TierId | null }
  | { type: "sponsorTiersSave"; sponsorTiers: SponsorTiersState }
  | { type: "level"; id: string; level: LevelId }
  | { type: "check"; id: string; index: number }
  | { type: "confirmGroup"; id: string }
  | { type: "decide"; id: string; decision: Decision }
  | { type: "claim"; id: string; group: GroupId }
  | { type: "advanceClaim"; id: string }
  | { type: "release"; id: string }
  | { type: "advancePayout"; id: string }
  | { type: "prospectClaim"; id: string; group: GroupId; name?: string }
  | { type: "prospectUpdate"; id: string; status?: ProspectStatus; notes?: string; owner?: ProspectOwner | null }
  | GameDayAction;

function log(state: DemoState, text: string): ActivityItem[] {
  return [{ text, when: "Today" }, ...state.activity].slice(0, 20);
}

export function reducer(state: DemoState, action: Action): DemoState {
  if (isGameDayAction(action)) {
    const next = reduceGameDay(state, action, TODAY);
    if (!next) return state;
    return { ...state, ...next.state, activity: log(state, next.text) };
  }
  switch (action.type) {
    case "load":
      return action.state;
    case "reset":
      return seedState();
    case "role":
      return { ...state, role: action.role };
    case "tier": {
      const cur = state.sponsors[action.id];
      if (!cur) return state;
      if (action.tier === "gold" && cur.tier !== "gold" && goldIsFull(state)) return state;
      return { ...state, sponsors: { ...state.sponsors, [action.id]: { ...cur, tier: action.tier } } };
    }
    case "sponsorTiersSave": {
      if (!canEditSponsorTiers(state.role)) return state;
      const next = normalizeSponsorTiers(action.sponsorTiers);
      if (next.goldCap < approvedGoldCount(state)) return state;
      return { ...state, sponsorTiers: next, activity: log(state, "Sponsor tiers saved") };
    }
    case "level":
      if (!state.sponsors[action.id]) return state;
      return { ...state, sponsors: { ...state.sponsors, [action.id]: { ...state.sponsors[action.id], level: action.level } } };
    case "check": {
      const cur = state.sponsors[action.id];
      if (!cur) return state;
      const checks = cur.checks.map((v, i) => (i === action.index ? !v : v));
      return { ...state, sponsors: { ...state.sponsors, [action.id]: { ...cur, checks } } };
    }
    case "confirmGroup": {
      const g = sponsorGroup(state, action.id);
      if (!g) return state;
      const cur = state.sponsors[action.id];
      return {
        ...state,
        sponsors: { ...state.sponsors, [action.id]: { ...cur, groupConfirmed: true } },
        activity: log(state, `${GROUPS[g.group].short} confirmed as selling group for ${businessName(action.id, state)}`),
      };
    }
    case "decide": {
      const cur = state.sponsors[action.id];
      if (!cur) return state;
      if (action.decision === "approved" && (!isAdminRole(state.role) || !cur.tier || adChecksPassed(cur) < AD_CHECKS.length)) return state;
      if (action.decision === "approved" && cur.tier === "gold" && goldIsFull(state) && !(cur.decision === "approved" && cur.tier === "gold")) return state;
      const decidedOn = action.decision === "waiting" ? null : TODAY;
      const next = {
        ...cur,
        decision: action.decision,
        decidedOn,
        approvedBy: action.decision === "approved" ? state.role : null,
        approvedChecks: action.decision === "approved" ? [...cur.checks] : null,
        signedAt: action.decision === "approved" ? TODAY : null,
      };
      const name = businessName(action.id, state);
      const text =
        action.decision === "approved"
          ? `${name} approved \u00b7 ${TIERS[cur.tier!].label} tier, ${LEVELS[cur.level].long}`
          : action.decision === "declined"
            ? `${name} declined`
            : `${name} moved back to the waiting list`;
      const prospects = syncProspectFromSponsorDecision(state, action.id, action.decision);
      return { ...state, sponsors: { ...state.sponsors, [action.id]: next }, prospects, activity: log(state, text) };
    }
    case "claim": {
      const existing = claimFor(state, action.id);
      if (existing && existing.status !== "released") return state;
      const fresh: Claim = { id: action.id, group: action.group, status: "claimed", claimedOn: TODAY, releasedOn: null };
      const claims = existing ? state.claims.map((c) => (c.id === action.id ? fresh : c)) : [...state.claims, fresh];
      return { ...state, claims, activity: log(state, `${GROUPS[action.group].short} claimed ${businessName(action.id, state)}`) };
    }
    case "advanceClaim": {
      const c = claimFor(state, action.id);
      if (!c || (c.status !== "claimed" && c.status !== "pitched")) return state;
      const status: ClaimStatus = c.status === "claimed" ? "pitched" : "landed";
      const text =
        status === "pitched"
          ? `${GROUPS[c.group].short} pitched ${businessName(c.id, state)}`
          : `${businessName(c.id, state)} landed by ${GROUPS[c.group].short}`;
      return { ...state, claims: state.claims.map((x) => (x.id === c.id ? { ...x, status } : x)), activity: log(state, text) };
    }
    case "release": {
      const c = claimFor(state, action.id);
      if (!c || !isActiveClaim(c)) return state;
      return {
        ...state,
        claims: state.claims.map((x) => (x.id === c.id ? { ...x, status: "released", releasedOn: TODAY } : x)),
        activity: log(state, `${GROUPS[c.group].short} released ${businessName(c.id, state)}`),
      };
    }
    case "advancePayout": {
      const cur = state.payouts[action.id] ?? { status: "pending" as PayoutStatus, date: null };
      if (cur.status === "paid") return state;
      const next: PayoutState =
        cur.status === "pending" ? { status: "scheduled", date: SCHEDULED_PAYOUT_DATE } : { status: "paid", date: TODAY };
      const text =
        next.status === "scheduled"
          ? `Payout scheduled for ${businessName(action.id, state)}`
          : `Payout marked paid for ${businessName(action.id, state)}`;
      return { ...state, payouts: { ...state.payouts, [action.id]: next }, activity: log(state, text) };
    }
    case "prospectClaim": {
      const prospect = state.prospects[action.id];
      if (!prospect || !canEditProspect(state.role, prospect)) return state;
      if (state.role !== "sixthgear" && roleGroup(state.role) !== action.group) return state;
      const owner: ProspectOwner = { name: action.name?.trim() || DEFAULT_CLAIM_OWNER[action.group], group: action.group };
      const status: ProspectStatus = prospect.status === "not_contacted" ? "contacted" : prospect.status;
      return applyProspectPatch(state, action.id, { owner, status }, `${GROUPS[action.group].short} claimed ${prospect.name}`);
    }
    case "prospectUpdate": {
      const prospect = state.prospects[action.id];
      if (!prospect || !canEditProspect(state.role, prospect)) return state;
      if (action.owner && prospect.owner && prospect.owner.group !== action.owner.group && state.role !== "sixthgear") return state;
      if (action.owner && state.role !== "sixthgear" && roleGroup(state.role) !== action.owner.group) return state;
      const nextStatus = action.status ?? prospect.status;
      if (nextStatus === "onboarded" && !(action.owner ?? prospect.owner)) return state;
      const patch: Partial<Prospect> = {};
      if (action.status) patch.status = action.status;
      if (action.notes !== undefined) patch.notes = action.notes;
      if (action.owner !== undefined) patch.owner = action.owner;
      if (action.status === "contacted" && !prospect.owner && !action.owner) {
        const group = roleGroup(state.role);
        if (group) patch.owner = { name: DEFAULT_CLAIM_OWNER[group], group };
      }
      const label =
        action.status && action.status !== prospect.status
          ? `${prospect.name} marked ${action.status.replace("_", " ")}`
          : `${prospect.name} updated`;
      return applyProspectPatch(state, action.id, patch, label);
    }
    default:
      return state;
  }
}

function syncProspectFromSponsorDecision(state: DemoState, sponsorId: string, decision: Decision): Record<string, Prospect> {
  const draft = state.prospectSponsors.find((s) => s.id === sponsorId);
  const prospectId = draft?.prospectId ?? Object.values(state.prospects).find((p) => p.sponsor_id === sponsorId)?.id;
  if (!prospectId || !state.prospects[prospectId]) return state.prospects;
  if (decision === "declined") {
    return {
      ...state.prospects,
      [prospectId]: { ...state.prospects[prospectId], status: "declined", last_touched_at: TODAY },
    };
  }
  if (decision === "waiting" || decision === "approved") {
    return {
      ...state.prospects,
      [prospectId]: { ...state.prospects[prospectId], status: "onboarded", last_touched_at: TODAY },
    };
  }
  return state.prospects;
}

function applyProspectPatch(state: DemoState, id: string, patch: Partial<Prospect>, activityText: string): DemoState {
  const current = state.prospects[id];
  if (!current) return state;
  let nextProspect: Prospect = { ...current, ...patch, last_touched_at: TODAY };
  let sponsors = state.sponsors;
  let prospectSponsors = state.prospectSponsors;
  let claims = state.claims;

  const leavingOnboard = current.status === "onboarded" && nextProspect.status !== "onboarded";
  const enteringOnboard = current.status !== "onboarded" && nextProspect.status === "onboarded";

  if (leavingOnboard && current.sponsor_id?.startsWith("draft-")) {
    const draftId = current.sponsor_id;
    prospectSponsors = prospectSponsors.filter((s) => s.id !== draftId);
    const { [draftId]: _removed, ...rest } = sponsors;
    sponsors = rest;
    claims = claims.filter((c) => c.id !== draftId);
    nextProspect = { ...nextProspect, sponsor_id: current.sponsor_id.startsWith("draft-") ? null : current.sponsor_id };
  }

  if (enteringOnboard) {
    const owner = nextProspect.owner;
    if (!owner) return state;
    const existingDraftId = nextProspect.sponsor_id;
    if (existingDraftId?.startsWith("draft-") && sponsors[existingDraftId]?.decision === "declined") {
      sponsors = {
        ...sponsors,
        [existingDraftId]: { ...sponsors[existingDraftId], decision: "waiting", decidedOn: null },
      };
    } else if (!nextProspect.sponsor_id) {
      const draftId = `draft-${id}`;
      nextProspect = { ...nextProspect, sponsor_id: draftId };
      if (!prospectSponsors.some((s) => s.id === draftId)) {
        prospectSponsors = [
          ...prospectSponsors,
          {
            id: draftId,
            name: nextProspect.name,
            received: TODAY,
            waitingOn: "School",
            rank: 5,
            category: nextProspect.category,
            notes: nextProspect.notes,
            prospectId: id,
          },
        ];
      }
      sponsors = {
        ...sponsors,
        [draftId]: { tier: null, level: "all", checks: [false, false, false, false, false], decision: "waiting", decidedOn: null, groupConfirmed: false, approvedBy: null, approvedChecks: null, signedAt: null },
      };
      const existing = claims.find((c) => c.id === draftId);
      const fresh: Claim = { id: draftId, group: owner.group, status: "pitched", claimedOn: TODAY, releasedOn: null };
      claims = existing ? claims.map((c) => (c.id === draftId ? fresh : c)) : [...claims, fresh];
    }
  }

  return {
    ...state,
    prospects: { ...state.prospects, [id]: nextProspect },
    sponsors,
    prospectSponsors,
    claims,
    activity: log(state, activityText),
  };
}

function parseOwner(value: unknown): ProspectOwner | null {
  if (!value || typeof value !== "object") return null;
  const owner = value as Partial<ProspectOwner>;
  if (typeof owner.name !== "string" || !owner.name.trim()) return null;
  if (owner.group !== "boosters" && owner.group !== "cheer") return null;
  return { name: owner.name, group: owner.group };
}

function isSavedSponsorInfo(value: unknown): value is SponsorInfo {
  if (!value || typeof value !== "object") return false;
  const info = value as Partial<SponsorInfo>;
  return typeof info.id === "string" && typeof info.name === "string" && typeof info.received === "string";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isSponsorState(value: unknown): value is SponsorState {
  if (!isRecord(value)) return false;
  const tierOk = value.tier === null || value.tier === "gold" || value.tier === "silver" || value.tier === "bronze";
  const levelOk = value.level === "varsity" || value.level === "jv" || value.level === "freshman" || value.level === "all";
  const decisionOk = value.decision === "waiting" || value.decision === "approved" || value.decision === "declined";
  return (
    tierOk &&
    levelOk &&
    decisionOk &&
    Array.isArray(value.checks) &&
    value.checks.length === AD_CHECKS.length &&
    value.checks.every((check) => typeof check === "boolean") &&
    (value.decidedOn === null || isString(value.decidedOn)) &&
    typeof value.groupConfirmed === "boolean" &&
    (value.approvedBy === undefined || value.approvedBy === null || value.approvedBy === "school" || value.approvedBy === "boosters" || value.approvedBy === "cheer" || value.approvedBy === "sixthgear") &&
    (value.approvedChecks === undefined ||
      value.approvedChecks === null ||
      (Array.isArray(value.approvedChecks) && value.approvedChecks.length === AD_CHECKS.length && value.approvedChecks.every((check) => typeof check === "boolean"))) &&
    (value.signedAt === undefined || value.signedAt === null || isString(value.signedAt))
  );
}

function approvalChecksFailed(checks: boolean[] | null | undefined): boolean {
  if (!checks || checks.length !== AD_CHECKS.length) return true;
  return checks.some((check) => check !== true);
}

function normalizeSponsor(value: SponsorState, seedIndex: number): SponsorState {
  if (value.decision !== "approved") {
    return { ...value, approvedBy: value.approvedBy ?? null, approvedChecks: value.approvedChecks ?? null, signedAt: value.signedAt ?? null };
  }
  const approvedChecks = value.approvedChecks ?? [...value.checks];
  const approvedBy = value.approvedBy ?? "school";
  if (approvalChecksFailed(approvedChecks) || approvalChecksFailed(value.checks) || !isAdminRole(approvedBy)) {
    return { ...value, decision: "waiting", decidedOn: null, approvedBy: null, approvedChecks: null, signedAt: null };
  }
  const signedAt = value.signedAt || value.decidedOn || addDays("2026-08-01", seedIndex);
  return {
    ...value,
    approvedBy,
    approvedChecks,
    signedAt,
  };
}

function mergeGameDayInfo(saved: InfoCard[], seed: InfoCard[]): InfoCard[] {
  return seed.map((card) => {
    const current = saved.find((c) => c.id === card.id);
    if (!current) return card;
    const byId = new Map(current.fields.map((field) => [field.id, field]));
    const fields = card.fields.map((field) => byId.get(field.id) ?? { ...field });
    for (const field of current.fields) {
      if (!fields.some((item) => item.id === field.id)) fields.push(field);
    }
    return { ...current, fields };
  });
}

function isClaim(value: unknown): value is Claim {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    (value.group === "boosters" || value.group === "cheer") &&
    (value.status === "claimed" || value.status === "pitched" || value.status === "landed" || value.status === "released") &&
    isString(value.claimedOn) &&
    (value.releasedOn === null || isString(value.releasedOn))
  );
}

function isPayout(value: unknown): value is PayoutState {
  if (!isRecord(value)) return false;
  return (value.status === "pending" || value.status === "scheduled" || value.status === "paid") && (value.date === null || isString(value.date));
}

function isActivity(value: unknown): value is ActivityItem {
  return isRecord(value) && isString(value.text) && isString(value.when);
}

function isGame(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.week) &&
    isString(value.date) &&
    isString(value.time) &&
    isString(value.opponent) &&
    typeof value.home === "boolean" &&
    isString(value.venue) &&
    isString(value.theme) &&
    isString(value.result) &&
    (value.source === "public" || value.source === "staff") &&
    (value.status === "needs_review" || value.status === "confirmed")
  );
}

function isPlayer(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const classOk = value.classYear === "" || value.classYear === "Fr." || value.classYear === "So." || value.classYear === "Jr." || value.classYear === "Sr.";
  const statusOk = value.status === "published" || value.status === "reviewed" || value.status === "draft" || value.status === "hidden";
  const sourceOk = value.source === "seed" || value.source === "staff" || value.source === "csv";
  return (
    isString(value.id) &&
    (value.team === "home" || value.team === "away") &&
    isString(value.number) &&
    isString(value.name) &&
    classOk &&
    isString(value.position) &&
    statusOk &&
    sourceOk &&
    (value.photo === undefined || isString(value.photo)) &&
    (value.photoDataUrl === undefined || value.photoDataUrl === null || isString(value.photoDataUrl)) &&
    (value.hidePhoto === undefined || typeof value.hidePhoto === "boolean") &&
    (value.firstName === undefined || isString(value.firstName)) &&
    (value.lastName === undefined || isString(value.lastName)) &&
    (value.height === undefined || isString(value.height)) &&
    (value.funFact === undefined || isString(value.funFact))
  );
}

function normalizePlayers(list: unknown): RosterPlayer[] | null {
  if (!Array.isArray(list) || !list.every(isPlayer)) return null;
  return (list as RosterPlayer[]).map((p) => normalizePlayer(p));
}

function isRemoval(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.playerId) &&
    isString(value.playerLabel) &&
    (value.kind === "hide_photo" || value.kind === "remove_player") &&
    isString(value.detail) &&
    (value.status === "pending" || value.status === "waiting" || value.status === "approved")
  );
}

function isStand(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.name) &&
    isString(value.location) &&
    isString(value.hours) &&
    Array.isArray(value.payments) &&
    value.payments.every(isString) &&
    isString(value.note) &&
    typeof value.open === "boolean"
  );
}

function isMenuItem(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.name) &&
    isString(value.category) &&
    isString(value.price) &&
    Array.isArray(value.dietary) &&
    value.dietary.every(isString) &&
    typeof value.soldOut === "boolean"
  );
}

function readSavedBranding(value: unknown): BrandingState {
  if (isBranding(value)) return normalizeBranding(value);
  if (!value || typeof value !== "object") return { ...DEFAULT_BRANDING };
  const raw = value as Record<string, unknown>;
  const candidate = {
    schoolName: typeof raw.schoolName === "string" ? raw.schoolName : DEFAULT_BRANDING.schoolName,
    mascot: typeof raw.mascot === "string" ? raw.mascot : DEFAULT_BRANDING.mascot,
    primary: typeof raw.primary === "string" ? raw.primary : DEFAULT_BRANDING.primary,
    accent: typeof raw.accent === "string" ? raw.accent : DEFAULT_BRANDING.accent,
    logoDataUrl: typeof raw.logoDataUrl === "string" || raw.logoDataUrl === null ? raw.logoDataUrl : DEFAULT_BRANDING.logoDataUrl,
    logoFileName: typeof raw.logoFileName === "string" ? raw.logoFileName : DEFAULT_BRANDING.logoFileName,
    logoFit: raw.logoFit === "fill" ? "fill" : "fit",
  } satisfies BrandingState;
  if (typeof raw.schoolName !== "string" || typeof raw.mascot !== "string" || typeof raw.primary !== "string" || typeof raw.accent !== "string") {
    return { ...DEFAULT_BRANDING };
  }
  return normalizeBranding(candidate);
}

function isInfoCard(value: unknown): boolean {
  if (!isRecord(value) || !isString(value.id) || !isString(value.title) || !Array.isArray(value.fields)) return false;
  return value.fields.every((field) => isRecord(field) && isString(field.id) && isString(field.label) && isString(field.value) && typeof field.show === "boolean");
}

/** Parse saved state defensively: anything unexpected falls back to the seed. */
export function parseSaved(raw: string | null): DemoState | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Omit<Partial<DemoState>, "v"> & { v?: number };
    const seed = seedState();
    if ((data.v !== 3 && data.v !== 4) || !isRecord(data.sponsors) || !Array.isArray(data.claims) || !isRecord(data.payouts) || !Array.isArray(data.activity)) return null;
    if (!Array.isArray(data.schedule) || !data.schedule.every(isGame) || typeof data.scheduleImportedLate !== "boolean") return null;
    if (!isRecord(data.rosters)) return null;
    const home = normalizePlayers(data.rosters.home);
    const away = normalizePlayers(data.rosters.away);
    const publishedHome = normalizePlayers(data.rosters.publishedHome);
    const publishedAway = normalizePlayers(data.rosters.publishedAway);
    if (!home || !away || !publishedHome || !publishedAway) return null;
    if (data.rosters.publishStatus !== "draft" && data.rosters.publishStatus !== "reviewed" && data.rosters.publishStatus !== "published") return null;
    if (data.rosters.publishedOn !== null && !isString(data.rosters.publishedOn)) return null;
    if (!Array.isArray(data.rosters.removalRequests) || !data.rosters.removalRequests.every(isRemoval)) return null;
    if (!isRecord(data.concessions) || !Array.isArray(data.concessions.stands) || !data.concessions.stands.every(isStand) || !Array.isArray(data.concessions.menu) || !data.concessions.menu.every(isMenuItem)) return null;
    if (!Array.isArray(data.gameDayInfo) || !data.gameDayInfo.every(isInfoCard)) return null;
    const branding = readSavedBranding(data.branding);
    if (!data.claims.every(isClaim) || !data.activity.every(isActivity)) return null;
    if (!Object.values(data.payouts).every(isPayout) || !Object.values(data.sponsors).every(isSponsorState)) return null;
    const seedIds = Object.keys(seed.sponsors);
    const sponsors = Object.fromEntries(
      Object.entries(data.sponsors).map(([id, value], index) => {
        const seedIndex = seedIds.indexOf(id);
        return [id, normalizeSponsor(value as SponsorState, seedIndex === -1 ? seedIds.length + index : seedIndex)];
      }),
    );
    const sponsorTiers = normalizeSponsorTiers((data as { sponsorTiers?: unknown }).sponsorTiers);
    if (!isRecord(data.prospects) || !Array.isArray(data.prospectSponsors) || !data.prospectSponsors.every(isSavedSponsorInfo)) return null;
    if (!ROLES.some((r) => r.id === data.role)) return null;
    for (const id of Object.keys(seed.sponsors)) {
      if (!isSponsorState(data.sponsors[id])) return null;
    }
    const prospects: Record<string, Prospect> = { ...seed.prospects };
    for (const id of Object.keys(seed.prospects)) {
      const p = data.prospects[id];
      if (!p || !isProspectStatus(p.status) || !isProspectCategory(p.category) || typeof p.distance_miles !== "number") return null;
      prospects[id] = { ...seed.prospects[id], ...p, owner: parseOwner(p.owner) };
    }
    return {
      ...(data as DemoState),
      v: 4,
      prospects,
      prospectSponsors: data.prospectSponsors,
      branding,
      sponsors,
      sponsorTiers,
      gameDayInfo: mergeGameDayInfo(data.gameDayInfo as InfoCard[], seed.gameDayInfo),
      rosters: { ...data.rosters, home, away, publishedHome, publishedAway },
    };
  } catch {
    return null;
  }
}
