/**
 * Seeded sponsor-prospecting data for the Riverside Hawks admin demo.
 * Fictional businesses around a fictional campus pin. No live Places or map calls.
 */

import type { GroupId } from "./admin-demo";

export const PROSPECT_STATUSES = ["not_contacted", "contacted", "onboarded", "declined"] as const;
export type ProspectStatus = (typeof PROSPECT_STATUSES)[number];

export const PROSPECT_CATEGORIES = [
  "Restaurants",
  "Auto",
  "Dental",
  "Real estate",
  "Insurance",
  "Bank / credit union",
  "Medical clinic",
  "Sporting goods",
] as const;
export type ProspectCategory = (typeof PROSPECT_CATEGORIES)[number];

export const RADIUS_OPTIONS = [1, 3, 5, 10] as const;
export type RadiusMiles = (typeof RADIUS_OPTIONS)[number];
export const DEFAULT_RADIUS: RadiusMiles = 5;

export type ProspectOwner = {
  name: string;
  group: GroupId;
};

export type Prospect = {
  id: string;
  name: string;
  category: ProspectCategory;
  /** Miles east of the fictional Riverside High pin. */
  east: number;
  /** Miles north of the fictional Riverside High pin. */
  north: number;
  distance_miles: number;
  status: ProspectStatus;
  notes: string;
  owner: ProspectOwner | null;
  last_touched_at: string | null;
  sponsor_id: string | null;
};

export const STATUS_LABEL: Record<ProspectStatus, string> = {
  not_contacted: "Not contacted",
  contacted: "Contacted",
  onboarded: "Onboarded",
  declined: "Declined",
};

export const STATUS_TONE: Record<ProspectStatus, string> = {
  not_contacted: "grey",
  contacted: "gold",
  onboarded: "green",
  declined: "burg",
};

/** Default owner names used when a group claims a row in the demo. */
export const DEFAULT_CLAIM_OWNER: Record<GroupId, string> = {
  boosters: "Jordan P.",
  cheer: "Sam K.",
};

export function ownerLabel(owner: ProspectOwner | null): string {
  if (!owner || typeof owner !== "object" || typeof owner.name !== "string" || !owner.name.trim()) return "Unclaimed";
  if (owner.group !== "boosters" && owner.group !== "cheer") return "Unclaimed";
  const group = owner.group === "boosters" ? "Boosters" : "Cheer";
  return `${owner.name}, ${group}`;
}

export function isOpenStatus(status: ProspectStatus): boolean {
  return status === "not_contacted" || status === "contacted";
}

function miles(east: number, north: number): number {
  return Math.round(Math.hypot(east, north) * 10) / 10;
}

function p(
  id: string,
  name: string,
  category: ProspectCategory,
  east: number,
  north: number,
  status: ProspectStatus,
  notes: string,
  owner: ProspectOwner | null,
  last_touched_at: string | null,
  sponsor_id: string | null = null,
): Prospect {
  return {
    id,
    name,
    category,
    east,
    north,
    distance_miles: miles(east, north),
    status,
    notes,
    owner,
    last_touched_at,
    sponsor_id,
  };
}

/**
 * 25 fictional businesses. The eight current Riverside demo sponsors are pre-linked
 * as onboarded. Distances sit between about 0.7 and 9.2 miles of the campus pin.
 */
export function seedProspects(): Record<string, Prospect> {
  const rows: Prospect[] = [
    p("riverbend", "Riverbend Pizza", "Restaurants", 1.1, 0.8, "onboarded", "Already in the sample program. Cheer landed this deal.", { name: "Riley N.", group: "cheer" }, "2026-09-09", "riverbend"),
    p("hale", "Hale Auto Care", "Auto", -1.8, 1.4, "onboarded", "Already in the sample program. Boosters landed this deal.", { name: "Jordan P.", group: "boosters" }, "2026-09-11", "hale"),
    p("brightsmile", "Bright Smile Dental", "Dental", 0.4, -0.8, "onboarded", "Already in the sample program. Cheer landed this deal.", { name: "Sam K.", group: "cheer" }, "2026-09-12", "brightsmile"),
    p("hawksnest", "Hawks Nest Credit Union", "Bank / credit union", -0.9, -1.5, "onboarded", "Already in the sample program. Boosters landed this deal.", { name: "Maya B.", group: "boosters" }, "2026-09-04", "hawksnest"),
    p("kickoff", "Kickoff Coffee", "Restaurants", 0.5, 0.5, "onboarded", "Already in the sample program. Cheer landed this deal.", { name: "Chris T.", group: "cheer" }, "2026-09-17", "kickoff"),
    p("fieldstone", "Fieldstone Realty", "Real estate", 2.6, -2.2, "onboarded", "Already in the sample program. Boosters landed this deal.", { name: "Jordan P.", group: "boosters" }, "2026-09-16", "fieldstone"),
    p("northline", "Northline Sporting Goods", "Sporting goods", -2.4, -1.1, "onboarded", "Already in the sample program. Boosters landed this deal.", { name: "Maya B.", group: "boosters" }, "2026-09-15", "northline"),
    p("lantern", "Lantern Family Clinic", "Medical clinic", 1.6, -1.2, "onboarded", "Already in the sample program. Boosters landed this deal.", { name: "Jordan P.", group: "boosters" }, "2026-09-18", "lantern"),

    p("oldmill", "Old Mill Diner", "Restaurants", 2.2, 1.7, "contacted", "Maya left a Friday-night flyer. Owner asked for a sample ad.", { name: "Maya B.", group: "boosters" }, "2026-09-16"),
    p("sideline", "Sideline Subs", "Restaurants", -3.4, 2.3, "not_contacted", "Busy after JV games. Good walk-up traffic.", null, null),
    p("tacos", "Friday Night Tacos", "Restaurants", 5.1, 3.5, "not_contacted", "Outside the default 5-mile ring. Worth a call if the radius opens to 10.", null, null),
    p("landing-grill", "Hawks Landing Grill", "Restaurants", -1.3, 2.6, "contacted", "Chris left a sample program. The owner asked about a Friday-night offer.", { name: "Chris T.", group: "cheer" }, "2026-09-17"),
    p("riverside-tire", "Riverside Tire & Lube", "Auto", 0.8, -1.7, "contacted", "Chris pitched a Bronze varsity spot. Follow up after the Week 3 game.", { name: "Chris T.", group: "cheer" }, "2026-09-14"),
    p("westridge", "West Ridge Collision", "Auto", -4.6, -2.9, "not_contacted", "Family shop on the west highway. Ask for the owner, not the front desk.", null, null),
    p("countyline", "County Line Gas & Go", "Auto", 6.8, -4.4, "declined", "Manager said they only buy highway billboards this year.", { name: "Maya B.", group: "boosters" }, "2026-09-08"),
    p("riverbend-dent", "Riverbend Family Dentistry", "Dental", 3.1, 1.8, "not_contacted", "New practice two blocks off Main. No current school sponsor in this office.", null, null),
    p("oakmain", "Oak & Main Orthodontics", "Dental", -5.8, 4.4, "contacted", "Maya dropped off the program sample. They want a parent-night mention.", { name: "Maya B.", group: "boosters" }, "2026-09-13"),
    p("homestead", "Homestead Realty Group", "Real estate", 3.9, -2.8, "not_contacted", "Two agents already sit on the booster board. Warm intro possible.", null, null),
    p("cedarpine", "Cedar & Pine Homes", "Real estate", -7.4, -5.4, "declined", "Office covers three towns and passed on a single-school ad.", { name: "Chris T.", group: "cheer" }, "2026-09-06"),
    p("harbor", "Harbor Lights Insurance", "Insurance", -1.6, -1.9, "contacted", "Boosters already hold a claim on the admin claims list. Packet left with the agent.", { name: "Jordan P.", group: "boosters" }, "2026-09-12"),
    p("summitpeak", "Summit Peak Insurance", "Insurance", 4.8, 4.7, "not_contacted", "Independent agency. Ask about a JV sideline package.", null, null),
    p("firstriverside", "First Riverside Bank", "Bank / credit union", 2.4, -1.9, "not_contacted", "Branch manager is a Hawks parent. Unclaimed.", null, null),
    p("valleytrust", "Valley Trust Credit Union", "Bank / credit union", 7.1, 5.8, "declined", "They already fund the neighboring district and declined a second school.", { name: "Maya B.", group: "boosters" }, "2026-09-05"),
    p("westfield", "Westfield Urgent Care", "Medical clinic", -3.2, -3.0, "contacted", "Chris spoke with the clinic lead. They asked about sports physicals.", { name: "Chris T.", group: "cheer" }, "2026-09-15"),
    p("meadowbrook", "Meadowbrook Pediatrics", "Medical clinic", 4.2, -4.1, "not_contacted", "Pediatric office near the youth fields. Unclaimed.", null, null),
  ];
  return Object.fromEntries(rows.map((row) => [row.id, row]));
}

export function prospectList(prospects: Record<string, Prospect>): Prospect[] {
  return Object.values(prospects);
}

export function inRadius(prospect: Prospect, radius: number): boolean {
  return prospect.distance_miles <= radius + 1e-9;
}

/** Categories with fewer onboarded sponsors rank as a better fit. */
export function categoryFitScore(prospects: Record<string, Prospect>, category: ProspectCategory): number {
  return prospectList(prospects).filter((p) => p.category === category && p.status === "onboarded").length;
}

export function compareProspects(a: Prospect, b: Prospect, prospects: Record<string, Prospect>): number {
  const aOpen = isOpenStatus(a.status) ? 0 : 1;
  const bOpen = isOpenStatus(b.status) ? 0 : 1;
  if (aOpen !== bOpen) return aOpen - bOpen;
  const fit = categoryFitScore(prospects, a.category) - categoryFitScore(prospects, b.category);
  if (fit !== 0) return fit;
  if (a.distance_miles !== b.distance_miles) return a.distance_miles - b.distance_miles;
  return a.name.localeCompare(b.name);
}

export type ProspectCounts = {
  total: number;
  not_contacted: number;
  contacted: number;
  onboarded: number;
  declined: number;
};

export function countProspects(rows: Prospect[]): ProspectCounts {
  const counts: ProspectCounts = { total: rows.length, not_contacted: 0, contacted: 0, onboarded: 0, declined: 0 };
  for (const row of rows) counts[row.status] += 1;
  return counts;
}

export function isProspectStatus(value: unknown): value is ProspectStatus {
  return typeof value === "string" && (PROSPECT_STATUSES as readonly string[]).includes(value);
}

export function isProspectCategory(value: unknown): value is ProspectCategory {
  return typeof value === "string" && (PROSPECT_CATEGORIES as readonly string[]).includes(value);
}
