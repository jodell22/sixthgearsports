export const SPONSOR_INQUIRY_EMAIL = "hello@sixthgearsports.com";

export const SPONSOR_LEVELS = ["Varsity", "JV", "Freshman", "All"] as const;

export type SponsorLevel = (typeof SPONSOR_LEVELS)[number] | "";

export type SponsorInterest = {
  business: string;
  contact: string;
  email: string;
  phone: string;
  school: string;
  level: SponsorLevel;
  note: string;
};

export type SponsorInterestErrors = Partial<Record<keyof SponsorInterest, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EMPTY_SPONSOR_INTEREST: SponsorInterest = {
  business: "",
  contact: "",
  email: "",
  phone: "",
  school: "",
  level: "",
  note: "",
};

export function validateSponsorInterest(fields: SponsorInterest): SponsorInterestErrors {
  const errors: SponsorInterestErrors = {};
  if (!fields.business.trim()) {
    errors.business = "Enter your business name.";
  }
  if (!fields.contact.trim()) {
    errors.contact = "Enter a contact name.";
  }
  const email = fields.email.trim();
  if (!email) {
    errors.email = "Enter an email address.";
  } else if (!EMAIL_RE.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  return errors;
}

export function sponsorInterestMailto(fields: SponsorInterest): string {
  const business = fields.business.trim();
  const subject = `Sponsor interest: ${business}`;
  const body = [
    `Business name: ${business}`,
    `Contact name: ${fields.contact.trim()}`,
    `Email: ${fields.email.trim()}`,
    `Phone: ${fields.phone.trim() || "(not provided)"}`,
    `School: ${fields.school.trim() || "(not provided)"}`,
    `Level: ${fields.level || "(not provided)"}`,
    "",
    "Note:",
    fields.note.trim() || "(none)",
  ].join("\n");
  return `mailto:${SPONSOR_INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
