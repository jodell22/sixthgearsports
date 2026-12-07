export type Sponsor = {
  id: string;
  name: string;
  tagline: string;
  offer: string;
  phone: string;
  phoneHref: string;
  siteLabel: string;
  siteHref: string;
  accent: string;
};

export type Player = {
  number: string;
  name: string;
  position: string;
  grade: number;
  /** Public path to a square headshot, e.g. "/demo/players/home-12-jordan-hale.jpg". */
  photo?: string;
};

/** Map the existing grade (9-12) to the class-year word shown on roster cards. */
export function gradeLabel(grade: number): string {
  if (grade === 9) return "Freshman";
  if (grade === 10) return "Sophomore";
  if (grade === 11) return "Junior";
  if (grade === 12) return "Senior";
  return `Grade ${grade}`;
}

export function playerSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function playerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = (parts.length > 1 ? parts[parts.length - 1]?.[0] : "") ?? "";
  return `${first}${last}`.toUpperCase();
}

export const SPONSORS: Sponsor[] = [
  {
    id: "pizza",
    name: "Riverbend Pizza",
    tagline: "Hot slices after the final whistle.",
    offer: "Show this screen for 10% off a large pizza.",
    phone: "(555) 010-0142",
    phoneHref: "tel:+15550100142",
    siteLabel: "riverbendpizza.example",
    siteHref: "https://example.com/?sponsor=riverbend-pizza",
    accent: "#9a3412",
  },
  {
    id: "auto",
    name: "Hale Auto Care",
    tagline: "Oil changes that finish before overtime.",
    offer: "Show this screen for $20 off an oil change.",
    phone: "(555) 010-0188",
    phoneHref: "tel:+15550100188",
    siteLabel: "haleautocare.example",
    siteHref: "https://example.com/?sponsor=hale-auto",
    accent: "#1d4e4a",
  },
  {
    id: "dentist",
    name: "Bright Smile Dental",
    tagline: "Game-day grins, weekday checkups.",
    offer: "Show this screen for a free new-patient exam.",
    phone: "(555) 010-0136",
    phoneHref: "tel:+15550100136",
    siteLabel: "brightsmile.example",
    siteHref: "https://example.com/?sponsor=bright-smile",
    accent: "#0f6e8c",
  },
  {
    id: "credit",
    name: "Hawks Nest Credit Union",
    tagline: "A local credit union for the home side.",
    offer: "Show this screen to skip the new-member fee.",
    phone: "(555) 010-0174",
    phoneHref: "tel:+15550100174",
    siteLabel: "hawksnestcu.example",
    siteHref: "https://example.com/?sponsor=hawks-nest",
    accent: "#1b3653",
  },
  {
    id: "coffee",
    name: "Kickoff Coffee",
    tagline: "Fuel for Friday night.",
    offer: "Show this screen for a free small coffee with any pastry.",
    phone: "(555) 010-0119",
    phoneHref: "tel:+15550100119",
    siteLabel: "kickoffcoffee.example",
    siteHref: "https://example.com/?sponsor=kickoff-coffee",
    accent: "#6b3a1f",
  },
  {
    id: "realtor",
    name: "Fieldstone Realty",
    tagline: "Find your next home field.",
    offer: "Show this screen for a free home-value estimate.",
    phone: "(555) 010-0160",
    phoneHref: "tel:+15550100160",
    siteLabel: "fieldstone.example",
    siteHref: "https://example.com/?sponsor=fieldstone",
    accent: "#3f4a32",
  },
  {
    id: "gear",
    name: "Northline Sporting Goods",
    tagline: "Gear up for the Hawks.",
    offer: "Show this screen for $10 off a $50 purchase.",
    phone: "(555) 010-0127",
    phoneHref: "tel:+15550100127",
    siteLabel: "northlinegear.example",
    siteHref: "https://example.com/?sponsor=northline",
    accent: "#7a1f2b",
  },
  {
    id: "clinic",
    name: "Lantern Family Clinic",
    tagline: "Walk-in care after the game.",
    offer: "Show this screen for $15 off a sports physical.",
    phone: "(555) 010-0155",
    phoneHref: "tel:+15550100155",
    siteLabel: "lanternclinic.example",
    siteHref: "https://example.com/?sponsor=lantern-clinic",
    accent: "#14532d",
  },
];

export const HOME_ROSTER: Player[] = [
  { number: "12", name: "Jordan Hale", position: "QB", grade: 12, photo: "/demo/players/jordan-hale.webp" },
  { number: "21", name: "Casey Nguyen", position: "RB", grade: 11, photo: "/demo/players/casey-nguyen.webp" },
  { number: "4", name: "Riley Brooks", position: "WR", grade: 11, photo: "/demo/players/riley-brooks.webp" },
  { number: "11", name: "Avery Chen", position: "WR", grade: 10, photo: "/demo/players/avery-chen.webp" },
  { number: "88", name: "Sam Patel", position: "TE", grade: 12, photo: "/demo/players/sam-patel.webp" },
  { number: "72", name: "Morgan Ellis", position: "OL", grade: 11, photo: "/demo/players/morgan-ellis.webp" },
  { number: "55", name: "Logan Wright", position: "DL", grade: 12, photo: "/demo/players/logan-wright.webp" },
  { number: "54", name: "Quinn Brooks", position: "LB", grade: 12, photo: "/demo/players/quinn-brooks.webp" },
  { number: "33", name: "Jamie Ortiz", position: "LB", grade: 10, photo: "/demo/players/jamie-ortiz.webp" },
  { number: "2", name: "Taylor Kim", position: "DB", grade: 10, photo: "/demo/players/taylor-kim.webp" },
  { number: "7", name: "Drew Alvarez", position: "DB", grade: 9, photo: "/demo/players/drew-alvarez.webp" },
  { number: "15", name: "Reese Okonkwo", position: "K", grade: 11, photo: "/demo/players/reese-okonkwo.webp" },
];

export const AWAY_ROSTER: Player[] = [
  { number: "8", name: "Cameron Blake", position: "QB", grade: 12, photo: "/demo/players/cameron-blake.webp" },
  { number: "22", name: "Harper Singh", position: "RB", grade: 11, photo: "/demo/players/harper-singh.webp" },
  { number: "3", name: "Noah Bennett", position: "WR", grade: 11, photo: "/demo/players/noah-bennett.webp" },
  { number: "19", name: "Skyler Adams", position: "WR", grade: 10, photo: "/demo/players/skyler-adams.webp" },
  { number: "81", name: "Parker Cole", position: "TE", grade: 12, photo: "/demo/players/parker-cole.webp" },
  { number: "65", name: "Rowan Mills", position: "OL", grade: 11, photo: "/demo/players/rowan-mills.webp" },
  { number: "90", name: "Drew Ibarra", position: "DL", grade: 11, photo: "/demo/players/drew-ibarra.webp" },
  { number: "44", name: "Alex Rivera", position: "LB", grade: 11, photo: "/demo/players/alex-rivera.webp" },
  { number: "5", name: "Morgan Blake", position: "DB", grade: 10, photo: "/demo/players/morgan-blake.webp" },
  { number: "16", name: "Quinn Ellis", position: "K", grade: 12, photo: "/demo/players/quinn-ellis.webp" },
];

export const SCHEDULE = [
  { week: "Week 1", opponent: "vs. Maple Creek", detail: "Home · Final", result: "W 27–14", status: "Done" },
  { week: "Week 2", opponent: "at Cedar Bend", detail: "Away · Final", result: "W 21–17", status: "Done" },
  { week: "Week 3", opponent: "vs. Lincoln Valley", detail: "Home · Friday, 7:00 PM", result: "Tonight", status: "Tonight" },
  { week: "Week 4", opponent: "at North Meadow", detail: "Away · Friday, 7:00 PM", result: "Next", status: "Next" },
  { week: "Week 5", opponent: "vs. Westbrook", detail: "Home · Oct 2, 7:00 PM", result: "", status: "Later" },
  { week: "Week 6", opponent: "at Oak Hollow", detail: "Away · Oct 9, 7:00 PM", result: "", status: "Later" },
];

export const CONCESSIONS = [
  ["Hot dog", "$3"],
  ["Nachos", "$4"],
  ["Popcorn", "$2"],
  ["Candy", "$2"],
  ["Bottled water", "$1"],
  ["Hot chocolate", "$2"],
];

export const SPONSOR_MAIL =
  "mailto:hello@sixthgearsports.com?subject=Become%20a%20sponsor&body=Business%20name%3A%0ASport(s)%3A%0AContact%3A%0A";
