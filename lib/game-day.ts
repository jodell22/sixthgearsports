/**
 * Game Day demo data: schedule, rosters, concessions and stadium info.
 * Fictional Riverside High Hawks. Nothing is scraped or sent to a server.
 */

import { AWAY_ROSTER, HOME_ROSTER, playerSlug, type Player } from "./demo-data";
import { DEFAULT_BRANDING, type BrandingState } from "./branding";

export type ClassYear = "Fr." | "So." | "Jr." | "Sr.";
export type GameStatus = "needs_review" | "confirmed";
export type GameSource = "public" | "staff";
export type PlayerStatus = "published" | "reviewed" | "draft" | "hidden";
export type RosterPublish = "draft" | "reviewed" | "published";
export type TeamSide = "home" | "away";
export type RemovalKind = "hide_photo" | "remove_player";
export type RemovalStatus = "pending" | "waiting" | "approved";
export type MenuCategory = "Hot Food" | "Snacks" | "Drinks" | "Treats";
export type DietaryTag = "Vegetarian" | "Gluten-free" | "Contains nuts";

export const POSITIONS = ["QB", "RB", "WR", "TE", "OL", "DL", "LB", "DB", "K"] as const;
export const POSITION_LABEL: Record<(typeof POSITIONS)[number], string> = {
  QB: "Quarterback",
  RB: "Running back",
  WR: "Wide receiver",
  TE: "Tight end",
  OL: "Offensive line",
  DL: "Defensive line",
  LB: "Linebacker",
  DB: "Defensive back",
  K: "Kicker",
};
export const CLASS_YEARS: ClassYear[] = ["Fr.", "So.", "Jr.", "Sr."];
export const MENU_CATEGORIES: MenuCategory[] = ["Hot Food", "Snacks", "Drinks", "Treats"];
export const DIETARY_TAGS: DietaryTag[] = ["Vegetarian", "Gluten-free", "Contains nuts"];
export const PAYMENT_OPTIONS = ["Cash", "Card / Tap to Pay", "Apple Pay / Google Pay"] as const;

export type ScheduleGame = {
  id: string;
  week: string;
  date: string;
  time: string;
  opponent: string;
  home: boolean;
  venue: string;
  theme: string;
  result: string;
  source: GameSource;
  status: GameStatus;
};

export type RosterPlayer = {
  id: string;
  team: TeamSide;
  number: string;
  name: string;
  firstName: string;
  lastName: string;
  classYear: ClassYear | "";
  position: string;
  status: PlayerStatus;
  photo?: string;
  photoDataUrl?: string | null;
  hidePhoto?: boolean;
  height: string;
  funFact: string;
  source: "seed" | "staff" | "csv";
};

export type RemovalRequest = {
  id: string;
  playerId: string;
  playerLabel: string;
  kind: RemovalKind;
  detail: string;
  status: RemovalStatus;
};

export type ConcessionStand = {
  id: string;
  name: string;
  location: string;
  hours: string;
  payments: string[];
  note: string;
  open: boolean;
};

export type MenuItem = {
  id: string;
  name: string;
  category: MenuCategory;
  price: string;
  dietary: DietaryTag[];
  soldOut: boolean;
};

export type InfoField = {
  id: string;
  label: string;
  value: string;
  show: boolean;
};

export type InfoCard = {
  id: string;
  title: string;
  fields: InfoField[];
};

export type GameDayState = {
  schedule: ScheduleGame[];
  scheduleImportedLate: boolean;
  rosters: {
    home: RosterPlayer[];
    away: RosterPlayer[];
    publishedHome: RosterPlayer[];
    publishedAway: RosterPlayer[];
    publishStatus: RosterPublish;
    publishedOn: string | null;
    removalRequests: RemovalRequest[];
  };
  concessions: {
    stands: ConcessionStand[];
    menu: MenuItem[];
  };
  gameDayInfo: InfoCard[];
  branding: BrandingState;
};

export const SAMPLE_CSV = `jersey,name,class_year,position
18,Morgan Hale,Jr.,WR
23,Alex Kim,So.,RB
41,Jamie Cole,Fr.,LB
9,Riley Santos,Sr.,DB
`;

export const LATE_IMPORT_GAMES: ScheduleGame[] = [
  game("wk9", "Wk 9", "2026-10-30", "7:00 PM", "Cedar Ridge", true, "Riverside Stadium", "", "", "public", "needs_review"),
  game("wk10", "Wk 10", "2026-11-06", "TBD", "Playoff TBD", true, "TBD", "Playoffs", "", "public", "needs_review"),
];

function game(
  id: string,
  week: string,
  date: string,
  time: string,
  opponent: string,
  home: boolean,
  venue: string,
  theme: string,
  result: string,
  source: GameSource,
  status: GameStatus,
): ScheduleGame {
  return { id, week, date, time, opponent, home, venue, theme, result, source, status };
}

function classFromGrade(grade: number): ClassYear {
  if (grade === 9) return "Fr.";
  if (grade === 10) return "So.";
  if (grade === 11) return "Jr.";
  return "Sr.";
}

export function classLabel(year: ClassYear | ""): string {
  if (year === "Fr.") return "Freshman";
  if (year === "So.") return "Sophomore";
  if (year === "Jr.") return "Junior";
  if (year === "Sr.") return "Senior";
  return "";
}

export function splitPlayerName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export function displayPlayerName(firstName: string, lastName: string): string {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
}

export function sentenceName(name: string): string {
  return name.trim().replace(/\.+$/, "");
}

export function positionOption(position: string): string {
  const label = POSITION_LABEL[position as (typeof POSITIONS)[number]];
  return label ? `${position} · ${label}` : position;
}

const SEED_EXTRAS: Record<string, { height: string; funFact: string }> = {
  "Casey Nguyen": { height: "5′10″", funFact: "Hasn't fumbled inside the 10 all season." },
  "Harper Singh": { height: "5′9″", funFact: "Team captain two seasons running." },
};

function seedPlayer(player: Player, team: TeamSide, number = player.number): RosterPlayer {
  const names = splitPlayerName(player.name);
  const extra = SEED_EXTRAS[player.name];
  return {
    id: `${team}-${playerSlug(player.name)}`,
    team,
    number,
    name: player.name,
    firstName: names.firstName,
    lastName: names.lastName,
    classYear: classFromGrade(player.grade),
    position: player.position,
    status: "published",
    photo: player.photo,
    photoDataUrl: null,
    hidePhoto: false,
    height: extra?.height ?? "",
    funFact: extra?.funFact ?? "",
    source: "seed",
  };
}

export function seedGameDay(): GameDayState {
  const home = HOME_ROSTER.map((p) => seedPlayer(p, "home"));
  const away = AWAY_ROSTER.map((p) => {
    if (p.name === "Noah Bennett") return seedPlayer(p, "away", "7");
    if (p.name === "Parker Cole") return seedPlayer(p, "away", "18");
    return seedPlayer(p, "away");
  });
  const drafts: RosterPlayer[] = [
    {
      id: "home-devon-m",
      team: "home",
      number: "14",
      name: "Devon M.",
      firstName: "Devon",
      lastName: "M.",
      classYear: "Jr.",
      position: "WR",
      status: "draft",
      photoDataUrl: null,
      height: "",
      funFact: "",
      source: "csv",
    },
    {
      id: "home-carter-b",
      team: "home",
      number: "52",
      name: "Carter B.",
      firstName: "Carter",
      lastName: "B.",
      classYear: "So.",
      position: "OL",
      status: "draft",
      photoDataUrl: null,
      height: "",
      funFact: "",
      source: "csv",
    },
  ];
  const workingHome = [...home, ...drafts];
  return {
    schedule: [
      game("wk1", "Wk 1", "2026-09-04", "7:00 PM", "Oakridge", false, "Oakridge Field", "", "W 28–14", "staff", "confirmed"),
      game("wk2", "Wk 2", "2026-09-11", "7:00 PM", "Pinecrest", true, "Riverside Stadium", "", "W 35–21", "staff", "confirmed"),
      game("wk3", "Wk 3", "2026-09-18", "7:00 PM", "Lincoln Valley", true, "Riverside Stadium", "", "", "staff", "confirmed"),
      game("wk4", "Wk 4", "2026-09-25", "7:00 PM", "Westview", false, "Westview Field", "", "", "public", "needs_review"),
      game("wk5", "Wk 5", "2026-10-02", "7:00 PM", "Central High", true, "Riverside Stadium", "Homecoming", "", "public", "needs_review"),
      game("wk6", "Wk 6", "2026-10-09", "7:00 PM", "Valley Tech", false, "Valley Tech Stadium", "", "", "public", "needs_review"),
      game("wk7", "Wk 7", "2026-10-16", "7:00 PM", "Northside", true, "Riverside Stadium", "Senior Night", "", "staff", "confirmed"),
      game("wk8", "Wk 8", "2026-10-23", "7:00 PM", "Summit Prep", false, "Summit Prep Field", "", "", "staff", "confirmed"),
    ],
    scheduleImportedLate: false,
    rosters: {
      home: workingHome,
      away,
      publishedHome: home.map((p) => ({ ...p })),
      publishedAway: away.map((p) => ({ ...p })),
      publishStatus: "reviewed",
      publishedOn: "2026-09-18",
      removalRequests: [
        {
          id: "R-014",
          playerId: "away-noah-bennett",
          playerLabel: "#7 Noah Bennett",
          kind: "hide_photo",
          detail: "Hide photo only",
          status: "pending",
        },
        {
          id: "R-015",
          playerId: "away-parker-cole",
          playerLabel: "#18 Parker Cole",
          kind: "remove_player",
          detail: "Remove from public roster",
          status: "pending",
        },
      ],
    },
    concessions: {
      stands: [
        {
          id: "main",
          name: "Main Home Stand",
          location: "West Concourse (behind home bleachers)",
          hours: "Opens 5:30 PM (90 min before kickoff) · Closes end of 3rd quarter",
          payments: ["Cash", "Card / Tap to Pay", "Apple Pay / Google Pay"],
          note: "Run by Riverside Booster Club — proceeds support Hawks athletics.",
          open: true,
        },
        {
          id: "north",
          name: "North Express Stand",
          location: "North End Zone (near visitor gate)",
          hours: "Opens 6:00 PM · Closes after halftime",
          payments: ["Card / Tap to Pay", "Apple Pay / Google Pay"],
          note: "Cashless express. Drinks and grab-and-go snacks only.",
          open: true,
        },
      ],
      menu: [
        { id: "hotdog", name: "All-Beef Hot Dog", category: "Hot Food", price: "$4.00", dietary: [], soldOut: false },
        { id: "burger", name: "Cheeseburger", category: "Hot Food", price: "$6.00", dietary: [], soldOut: false },
        { id: "pretzel", name: "Soft Pretzel w/ Cheese", category: "Hot Food", price: "$4.50", dietary: ["Vegetarian"], soldOut: false },
        { id: "nachos", name: "Loaded Nachos", category: "Snacks", price: "$5.00", dietary: ["Vegetarian"], soldOut: false },
        { id: "popcorn", name: "Popcorn", category: "Snacks", price: "$2.00", dietary: ["Vegetarian", "Gluten-free"], soldOut: false },
        { id: "cocoa", name: "Hot Cocoa", category: "Drinks", price: "$3.00", dietary: ["Vegetarian"], soldOut: true },
        { id: "water", name: "Bottled Water", category: "Drinks", price: "$2.00", dietary: ["Gluten-free"], soldOut: false },
        { id: "sports", name: "Sports Drink", category: "Drinks", price: "$3.00", dietary: [], soldOut: false },
        { id: "cookie", name: "Chocolate Chip Cookie", category: "Treats", price: "$2.00", dietary: ["Vegetarian"], soldOut: false },
        { id: "candy", name: "Peanut Candy Bar", category: "Treats", price: "$2.00", dietary: ["Contains nuts"], soldOut: false },
      ],
    },
    gameDayInfo: [
      {
        id: "arrival",
        title: "Arrival & Tickets",
        fields: [
          { id: "gates", label: "Gates open", value: "5:30 PM — 90 min before kickoff", show: true },
          { id: "entrances", label: "Stadium entrances", value: "Main gate on the west side. Visitor gate at the north end zone.", show: true },
          { id: "tickets", label: "Ticket prices (sample)", value: "Adults $8 · Students w/ ID $5 · Seniors 65+ $5 · Under 6 Free", show: true },
          { id: "buy", label: "Where to buy", value: "At any gate (cash or card) or online via GoFan (sample).", show: true },
          { id: "reentry", label: "Re-entry policy", value: "No re-entry after leaving stadium gates.", show: true },
        ],
      },
      {
        id: "parking",
        title: "Parking & Policies",
        fields: [
          { id: "parking", label: "Parking", value: "General: West Lot. Overflow: Riverside Elementary. ADA: by the Main Gate.", show: true },
          { id: "bags", label: "Bag policy", value: "Clear bags only (12×6×12 in) or a small clutch. Medical bags and diaper bags OK.", show: true },
          { id: "outside-food", label: "Outside food and drink", value: "No outside food or drinks. Sealed water bottles OK.", show: true },
          { id: "weather", label: "Weather & lightning", value: "30-minute delay if lightning is within 10 miles. Updates via PA and here.", show: true },
        ],
      },
      {
        id: "services",
        title: "Stadium Services, Media & Contact",
        fields: [
          { id: "seating", label: "Seating & accessibility", value: "Home: west bleachers. Visitors: east bleachers. ADA deck beside the press box.", show: true },
          { id: "aid", label: "Restrooms & first aid", value: "Restrooms behind the home bleachers. First aid at the press box. Ask any staff member in a gold vest.", show: true },
          { id: "media", label: "Livestream & radio", value: "NFHS Network stream (sample) · KRVH 98.5 FM (sample).", show: true },
          { id: "lost", label: "Lost & found", value: "Ticket booth at the Main Gate during the game, then the athletic office.", show: true },
          { id: "contact", label: "Game-day contact", value: "Athletic office sample line, answered until 30 minutes after the final whistle.", show: true },
        ],
      },
    ],
    branding: { ...DEFAULT_BRANDING },
  };
}

export function needsReviewGames(schedule: ScheduleGame[]): ScheduleGame[] {
  return schedule.filter((g) => g.status === "needs_review");
}

export function allRosterPlayers(rosters: GameDayState["rosters"]): RosterPlayer[] {
  return [...rosters.home, ...rosters.away];
}

export function playerHasPhoto(player: RosterPlayer): boolean {
  return Boolean(player.photoDataUrl || player.photo) && !player.hidePhoto;
}

export function playersNeedingPhotos(rosters: GameDayState["rosters"]): RosterPlayer[] {
  return allRosterPlayers(rosters).filter((p) => p.status !== "hidden" && !playerHasPhoto(p));
}

export function pendingRemovals(rosters: GameDayState["rosters"]): RemovalRequest[] {
  return rosters.removalRequests.filter((r) => r.status === "pending" || r.status === "waiting");
}

export function rosterBadgeCount(rosters: GameDayState["rosters"]): number {
  const drafts = allRosterPlayers(rosters).filter((p) => p.status === "draft").length;
  return pendingRemovals(rosters).length + drafts;
}

export function fanPlayers(list: RosterPlayer[]): RosterPlayer[] {
  return list.filter((p) => p.status === "published");
}

export function fanExtraLine(player: Pick<RosterPlayer, "height" | "funFact">): string {
  const height = player.height.trim();
  const fact = player.funFact.trim();
  if (height && fact) return `${height} · "${fact}"`;
  if (height) return height;
  if (fact) return `"${fact}"`;
  return "";
}

export function normalizeJersey(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (!/^\d+$/.test(trimmed)) return trimmed;
  return String(Number(trimmed));
}

export function parseHeight(raw: string): { ok: true; value: string } | { ok: false } {
  const text = raw.trim();
  if (!text) return { ok: true, value: "" };
  const match = /^(\d)\s*(?:['′]|-)\s*(\d{1,2})\s*(?:["″]|'')?$/.exec(text);
  if (!match) return { ok: false };
  const feet = Number(match[1]);
  const inches = Number(match[2]);
  if (!Number.isInteger(feet) || !Number.isInteger(inches) || inches > 11) return { ok: false };
  const total = feet * 12 + inches;
  if (total < 48 || total > 90) return { ok: false };
  return { ok: true, value: `${feet}′${inches}″` };
}

export function normalizePlayer(player: RosterPlayer): RosterPlayer {
  const names = player.firstName || player.lastName ? { firstName: player.firstName ?? "", lastName: player.lastName ?? "" } : splitPlayerName(player.name);
  const firstName = names.firstName;
  const lastName = names.lastName;
  return {
    ...player,
    firstName,
    lastName,
    name: displayPlayerName(firstName, lastName) || player.name,
    classYear: player.classYear ?? "",
    height: player.height ?? "",
    funFact: player.funFact ?? "",
  };
}

export function gameWhen(game: ScheduleGame): string {
  const [, m, d] = game.date.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const wd = weekdays[new Date(Date.UTC(Number(game.date.slice(0, 4)), m - 1, d)).getUTCDay()];
  return `${wd} ${months[m - 1]} ${d} · ${game.time}`;
}

export function opponentLabel(game: ScheduleGame): string {
  return `${game.home ? "vs." : "at"} ${game.opponent}`;
}

export function sourceLabel(source: GameSource): string {
  return source === "public" ? "Public import" : "Staff entered";
}

export type CsvRow = {
  line: number;
  jersey: string;
  name: string;
  classYear: string;
  position: string;
  errors: string[];
};

export function parseRosterCsv(text: string, teamPlayers: RosterPlayer[]): CsvRow[] {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length === 0) return [];
  const header = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const idx = {
    jersey: header.indexOf("jersey"),
    name: header.indexOf("name"),
    classYear: header.findIndex((h) => h === "class_year" || h === "class"),
    position: header.indexOf("position"),
  };
  const body = idx.jersey >= 0 && idx.name >= 0 ? lines.slice(1) : lines;
  const used = new Map(teamPlayers.map((p) => [p.number, p.name]));
  const seen = new Map<string, string>();
  return body.map((line, i) => {
    const cols = splitCsvLine(line);
    const jersey = (idx.jersey >= 0 ? cols[idx.jersey] : cols[0] ?? "").trim();
    const name = (idx.name >= 0 ? cols[idx.name] : cols[1] ?? "").trim();
    const classYear = (idx.classYear >= 0 ? cols[idx.classYear] : cols[2] ?? "").trim();
    const position = (idx.position >= 0 ? cols[idx.position] : cols[3] ?? "").trim().toUpperCase();
    const errors: string[] = [];
    const num = Number(jersey);
    if (!name) errors.push("Enter a player name.");
    if (!jersey || !Number.isInteger(num) || num < 0 || num > 99) errors.push("Add a jersey number (0–99).");
    else if (used.has(jersey)) errors.push(`Jersey #${jersey} is already assigned to ${used.get(jersey)}.`);
    else if (seen.has(jersey)) errors.push(`Jersey #${jersey} is already assigned to ${seen.get(jersey)}.`);
    if (!CLASS_YEARS.includes(classYear as ClassYear)) errors.push("Use Fr., So., Jr., or Sr.");
    if (!POSITIONS.includes(position as (typeof POSITIONS)[number])) errors.push("Use a position such as QB, RB, WR, or OL.");
    if (jersey && name && errors.length === 0) seen.set(jersey, name);
    return { line: i + 1, jersey, name, classYear, position, errors };
  });
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === "," && !quoted) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

export function csvPlayers(rows: CsvRow[], team: TeamSide): RosterPlayer[] {
  return rows
    .filter((r) => r.errors.length === 0)
    .map((r) => {
      const names = splitPlayerName(r.name);
      return {
        id: `${team}-csv-${r.jersey}-${playerSlug(r.name)}-${r.line}`,
        team,
        number: normalizeJersey(r.jersey),
        name: r.name,
        firstName: names.firstName,
        lastName: names.lastName,
        classYear: r.classYear as ClassYear,
        position: r.position,
        status: "draft" as const,
        photoDataUrl: null,
        height: "",
        funFact: "",
        source: "csv" as const,
      };
    });
}

export function markRosterDirty<T extends { publishStatus: RosterPublish }>(rosters: T): T {
  return { ...rosters, publishStatus: rosters.publishStatus === "published" ? "draft" : rosters.publishStatus === "reviewed" ? "draft" : "draft" };
}

function patchPlayer(list: RosterPlayer[], id: string, patch: Partial<RosterPlayer>): RosterPlayer[] {
  return list.map((p) => (p.id === id ? { ...p, ...patch } : p));
}

function findPlayer(rosters: GameDayState["rosters"], id: string): RosterPlayer | undefined {
  return rosters.home.find((p) => p.id === id) ?? rosters.away.find((p) => p.id === id);
}

export type GameDayAction =
  | { type: "scheduleConfirm"; id: string }
  | { type: "scheduleConfirmAll" }
  | { type: "scheduleImport" }
  | { type: "scheduleSave"; game: ScheduleGame }
  | { type: "scheduleRemove"; id: string }
  | { type: "rosterSavePlayer"; player: RosterPlayer }
  | { type: "rosterHide"; id: string; hidden: boolean }
  | { type: "rosterPhoto"; id: string; photoDataUrl: string | null }
  | { type: "rosterImport"; players: RosterPlayer[] }
  | { type: "rosterMarkReviewed" }
  | { type: "rosterPublish" }
  | { type: "removalApprove"; id: string }
  | { type: "removalAsk"; id: string }
  | { type: "standSave"; stand: ConcessionStand }
  | { type: "standToggle"; id: string }
  | { type: "standRemove"; id: string }
  | { type: "menuSave"; item: MenuItem }
  | { type: "menuSoldOut"; id: string; soldOut: boolean }
  | { type: "menuRemove"; id: string }
  | { type: "gameDayInfoSave"; info: InfoCard[] }
  | { type: "brandingSave"; branding: BrandingState }
  | { type: "brandingReset" };

export function isGameDayAction(action: { type: string }): action is GameDayAction {
  return (
    action.type.startsWith("schedule") ||
    action.type.startsWith("roster") ||
    action.type.startsWith("removal") ||
    action.type.startsWith("stand") ||
    action.type.startsWith("menu") ||
    action.type === "gameDayInfoSave" ||
    action.type === "brandingSave" ||
    action.type === "brandingReset"
  );
}

export function reduceGameDay(state: GameDayState, action: GameDayAction, today: string): { state: GameDayState; text: string } | null {
  switch (action.type) {
    case "scheduleConfirm": {
      const game = state.schedule.find((g) => g.id === action.id);
      if (!game || game.status === "confirmed") return null;
      return {
        state: { ...state, schedule: state.schedule.map((g) => (g.id === action.id ? { ...g, status: "confirmed" } : g)) },
        text: `${game.week} ${opponentLabel(game)} confirmed.`,
      };
    }
    case "scheduleConfirmAll": {
      const n = needsReviewGames(state.schedule).length;
      if (n === 0) return null;
      return {
        state: { ...state, schedule: state.schedule.map((g) => ({ ...g, status: "confirmed" as const })) },
        text: `Confirmed ${n} imported ${n === 1 ? "game" : "games"}.`,
      };
    }
    case "scheduleImport": {
      if (state.scheduleImportedLate) {
        return { state, text: "Schedule is up to date — no new public games found." };
      }
      return {
        state: { ...state, schedule: [...state.schedule, ...LATE_IMPORT_GAMES.map((g) => ({ ...g }))], scheduleImportedLate: true },
        text: "Imported 2 games from public schedule — review and confirm below.",
      };
    }
    case "scheduleSave": {
      const exists = state.schedule.some((g) => g.id === action.game.id);
      const schedule = exists ? state.schedule.map((g) => (g.id === action.game.id ? action.game : g)) : [...state.schedule, action.game];
      return { state: { ...state, schedule }, text: exists ? `${action.game.week} updated.` : `${action.game.week} added to the schedule.` };
    }
    case "scheduleRemove": {
      const game = state.schedule.find((g) => g.id === action.id);
      if (!game) return null;
      return {
        state: { ...state, schedule: state.schedule.filter((g) => g.id !== action.id) },
        text: `Removed ${game.week} ${opponentLabel(game)}. You can undo this right after.`,
      };
    }
    case "rosterSavePlayer": {
      const player = normalizePlayer(action.player);
      const side = player.team;
      const list = state.rosters[side];
      const exists = list.some((p) => p.id === player.id);
      const nextList = exists ? list.map((p) => (p.id === player.id ? player : p)) : [...list, player];
      const publishedLive = exists && player.status === "published" && state.rosters.publishStatus === "published";
      return {
        state: { ...state, rosters: publishedLive ? { ...state.rosters, [side]: nextList, publishedHome: side === "home" ? nextList.map((p) => ({ ...p })) : state.rosters.publishedHome, publishedAway: side === "away" ? nextList.map((p) => ({ ...p })) : state.rosters.publishedAway } : markRosterDirty({ ...state.rosters, [side]: nextList }) },
        text: publishedLive
          ? `Saved ${sentenceName(player.name)}. The fan program is updated.`
          : exists
            ? `Saved ${sentenceName(player.name)}. Publish the roster to show changes to fans.`
            : `${player.name} added as Draft.`,
      };
    }
    case "rosterHide": {
      const player = findPlayer(state.rosters, action.id);
      if (!player) return null;
      const status: PlayerStatus = action.hidden ? "hidden" : player.source === "seed" ? "published" : "draft";
      const side = player.team;
      const rosters = {
        ...state.rosters,
        [side]: patchPlayer(state.rosters[side], action.id, { status }),
        publishedHome: patchPlayer(state.rosters.publishedHome, action.id, { status: action.hidden ? "hidden" : "published" }),
        publishedAway: patchPlayer(state.rosters.publishedAway, action.id, { status: action.hidden ? "hidden" : "published" }),
      };
      return {
        state: { ...state, rosters: action.hidden ? rosters : markRosterDirty(rosters) },
        text: action.hidden ? `Removed ${player.name} from the roster. You can undo this right after.` : `Restored ${player.name}.`,
      };
    }
    case "rosterPhoto": {
      const player = findPlayer(state.rosters, action.id);
      if (!player) return null;
      const side = player.team;
      const patch = action.photoDataUrl
        ? { photoDataUrl: action.photoDataUrl, hidePhoto: false }
        : { photoDataUrl: null, photo: undefined, hidePhoto: false };
      return {
        state: {
          ...state,
          rosters: markRosterDirty({ ...state.rosters, [side]: patchPlayer(state.rosters[side], action.id, patch) }),
        },
        text: action.photoDataUrl ? `Photo saved for ${player.name.replace(/\.$/, "")}. Publish the roster to show it to fans.` : `Removed ${player.name}'s photo. Initials will show after you publish.`,
      };
    }
    case "rosterImport": {
      if (action.players.length === 0) return null;
      const team = action.players[0].team;
      return {
        state: { ...state, rosters: markRosterDirty({ ...state.rosters, [team]: [...state.rosters[team], ...action.players] }) },
        text: `Imported ${action.players.length} ${action.players.length === 1 ? "player" : "players"} as Draft.`,
      };
    }
    case "rosterMarkReviewed": {
      if (state.rosters.publishStatus !== "draft") return null;
      const review = (list: RosterPlayer[]) => list.map((p) => (p.status === "draft" ? { ...p, status: "reviewed" as const } : p));
      return {
        state: { ...state, rosters: { ...state.rosters, home: review(state.rosters.home), away: review(state.rosters.away), publishStatus: "reviewed" } },
        text: "Roster marked reviewed. Publish when you are ready.",
      };
    }
    case "rosterPublish": {
      const publishList = (list: RosterPlayer[]) =>
        list.map((p) => (p.status === "reviewed" ? { ...p, status: "published" as const } : p));
      const home = publishList(state.rosters.home);
      const away = publishList(state.rosters.away);
      return {
        state: {
          ...state,
          rosters: {
            ...state.rosters,
            home,
            away,
            publishedHome: home.map((p) => ({ ...p })),
            publishedAway: away.map((p) => ({ ...p })),
            publishStatus: "published",
            publishedOn: today,
          },
        },
        text: "Roster published to the fan program.",
      };
    }
    case "removalApprove": {
      const req = state.rosters.removalRequests.find((r) => r.id === action.id);
      if (!req || req.status === "approved") return null;
      const player = findPlayer(state.rosters, req.playerId);
      if (!player) return null;
      const patch: Partial<RosterPlayer> = req.kind === "hide_photo" ? { hidePhoto: true } : { status: "hidden" };
      const side = player.team;
      const publishedKey = side === "home" ? "publishedHome" : "publishedAway";
      return {
        state: {
          ...state,
          rosters: {
            ...state.rosters,
            [side]: patchPlayer(state.rosters[side], player.id, patch),
            [publishedKey]: patchPlayer(state.rosters[publishedKey], player.id, patch),
            removalRequests: state.rosters.removalRequests.map((r) => (r.id === req.id ? { ...r, status: "approved" as const } : r)),
          },
        },
        text: req.kind === "hide_photo" ? `Hid ${player.name}'s photo on the fan roster.` : `Removed ${player.name} from the fan roster.`,
      };
    }
    case "removalAsk": {
      const req = state.rosters.removalRequests.find((r) => r.id === action.id);
      if (!req || req.status !== "pending") return null;
      return {
        state: {
          ...state,
          rosters: {
            ...state.rosters,
            removalRequests: state.rosters.removalRequests.map((r) => (r.id === action.id ? { ...r, status: "waiting" as const } : r)),
          },
        },
        text: `${req.id} marked waiting on parent.`,
      };
    }
    case "standSave": {
      const exists = state.concessions.stands.some((s) => s.id === action.stand.id);
      const stands = exists ? state.concessions.stands.map((s) => (s.id === action.stand.id ? action.stand : s)) : [...state.concessions.stands, action.stand];
      return { state: { ...state, concessions: { ...state.concessions, stands } }, text: exists ? `${action.stand.name} updated.` : `${action.stand.name} added.` };
    }
    case "standToggle": {
      const stand = state.concessions.stands.find((s) => s.id === action.id);
      if (!stand) return null;
      return {
        state: {
          ...state,
          concessions: { ...state.concessions, stands: state.concessions.stands.map((s) => (s.id === action.id ? { ...s, open: !s.open } : s)) },
        },
        text: `${stand.name} marked ${stand.open ? "closed" : "open"}.`,
      };
    }
    case "standRemove": {
      const stand = state.concessions.stands.find((s) => s.id === action.id);
      if (!stand) return null;
      return {
        state: { ...state, concessions: { ...state.concessions, stands: state.concessions.stands.filter((s) => s.id !== action.id) } },
        text: `Removed ${stand.name}. Fans no longer see this stand. You can undo this right after.`,
      };
    }
    case "menuSave": {
      const exists = state.concessions.menu.some((m) => m.id === action.item.id);
      const menu = exists ? state.concessions.menu.map((m) => (m.id === action.item.id ? action.item : m)) : [...state.concessions.menu, action.item];
      return { state: { ...state, concessions: { ...state.concessions, menu } }, text: exists ? `${action.item.name} updated.` : `${action.item.name} added to the menu.` };
    }
    case "menuSoldOut": {
      const item = state.concessions.menu.find((m) => m.id === action.id);
      if (!item) return null;
      return {
        state: {
          ...state,
          concessions: { ...state.concessions, menu: state.concessions.menu.map((m) => (m.id === action.id ? { ...m, soldOut: action.soldOut } : m)) },
        },
        text: action.soldOut ? `${item.name} marked sold out.` : `${item.name} is available again.`,
      };
    }
    case "menuRemove": {
      const item = state.concessions.menu.find((m) => m.id === action.id);
      if (!item) return null;
      return {
        state: { ...state, concessions: { ...state.concessions, menu: state.concessions.menu.filter((m) => m.id !== action.id) } },
        text: `Removed ${item.name} from the menu. You can undo this right after.`,
      };
    }
    case "gameDayInfoSave":
      return { state: { ...state, gameDayInfo: action.info }, text: "Game Day Info saved to the fan program." };
    case "brandingSave":
      return { state: { ...state, branding: action.branding }, text: "Branding saved. The admin, fan program and player cards are updated." };
    case "brandingReset":
      return { state: { ...state, branding: { ...DEFAULT_BRANDING } }, text: "School branding restored to Riverside navy and gold." };
  }
}

export function gameDayInfoComplete(info: InfoCard[]): boolean {
  return info.every((card) => card.fields.every((f) => f.value.trim().length > 0));
}
