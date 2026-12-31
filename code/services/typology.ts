/**
 * POLIS v0.4.0 typology system (Lane B).
 * One registry for every kind of node on the network — citizens, officials,
 * entities — so badges, directory filters, and profile headers all agree.
 * Colors are mid-tone hues that stay legible on the plum dark theme and the
 * blush light theme; badges render them as border + text over a color-mix
 * wash, never as a filled background behind body text.
 */
import {
  Briefcase,
  Building,
  Flag,
  GraduationCap,
  Hammer,
  HandHeart,
  HeartHandshake,
  Landmark,
  Library,
  Megaphone,
  Newspaper,
  Radio,
  School,
  User,
  Vote,
  type LucideIcon,
} from "lucide-react";

export const TYPOLOGIES = [
  "citizen",
  "organizer",
  "journalist",
  "student",
  "official",
  "candidate",
  "agency",
  "nonprofit",
  "business",
  "media",
  "union",
  "mutual-aid",
  "campaign",
  "school",
  "library",
] as const;

export type Typology = (typeof TYPOLOGIES)[number];

export interface TypologyMeta {
  id: Typology;
  label: string;
  plural: string;
  /** Accent hue for badge border/text, avatar ring, cover wash. */
  color: string;
  icon: LucideIcon;
  /** One-line definition shown in the directory legend / About tab. */
  blurb: string;
  /** Which profile route this type lives on. */
  route: "u" | "official" | "entity";
}

export const TYPOLOGY: Record<Typology, TypologyMeta> = {
  citizen: {
    id: "citizen", label: "Citizen", plural: "Citizens", color: "#f2a7c3",
    icon: User, route: "u",
    blurb: "A person in the townhall — auditing, commenting, raising actions.",
  },
  organizer: {
    id: "organizer", label: "Organizer", plural: "Organizers", color: "#ff9e7a",
    icon: Megaphone, route: "u",
    blurb: "Builds campaigns, turnout, and durable local organization.",
  },
  journalist: {
    id: "journalist", label: "Journalist", plural: "Journalists", color: "#8fd0ff",
    icon: Newspaper, route: "u",
    blurb: "Reports on public power; bylines and beats on the record.",
  },
  student: {
    id: "student", label: "Student", plural: "Students", color: "#b7a6ff",
    icon: GraduationCap, route: "u",
    blurb: "Learning the system while living under it — schools, boards, budgets.",
  },
  official: {
    id: "official", label: "Official", plural: "Officials", color: "#e8c476",
    icon: Landmark, route: "official",
    blurb: "Holds public office. Photo, term, plane position, and 5-year record.",
  },
  candidate: {
    id: "candidate", label: "Candidate", plural: "Candidates", color: "#ffd166",
    icon: Vote, route: "official",
    blurb: "Running for office — platform and record under the same audit.",
  },
  agency: {
    id: "agency", label: "Agency", plural: "Agencies", color: "#9db8d2",
    icon: Building, route: "entity",
    blurb: "A public body: department, board, commission, or authority.",
  },
  nonprofit: {
    id: "nonprofit", label: "Nonprofit", plural: "Nonprofits", color: "#7fe3c3",
    icon: HeartHandshake, route: "entity",
    blurb: "Mission organization — services, advocacy, legal defense.",
  },
  business: {
    id: "business", label: "Business", plural: "Businesses", color: "#f0b27a",
    icon: Briefcase, route: "entity",
    blurb: "A local business in the civic economy — contracts, jobs, storefronts.",
  },
  media: {
    id: "media", label: "Media", plural: "Media outlets", color: "#7ad1f0",
    icon: Radio, route: "entity",
    blurb: "An outlet or channel covering the county and beyond.",
  },
  union: {
    id: "union", label: "Union", plural: "Unions", color: "#ff8fa3",
    icon: Hammer, route: "entity",
    blurb: "Workers organized — locals, councils, bargaining units.",
  },
  "mutual-aid": {
    id: "mutual-aid", label: "Mutual aid", plural: "Mutual-aid networks", color: "#a3e635",
    icon: HandHeart, route: "entity",
    blurb: "Neighbors resourcing neighbors, outside market and state.",
  },
  campaign: {
    id: "campaign", label: "Campaign", plural: "Campaigns", color: "#f472b6",
    icon: Flag, route: "entity",
    blurb: "An electoral or issue campaign with a target and a deadline.",
  },
  school: {
    id: "school", label: "School", plural: "Schools", color: "#c4b5fd",
    icon: School, route: "entity",
    blurb: "A school, district, or campus community.",
  },
  library: {
    id: "library", label: "Library", plural: "Libraries", color: "#fda4af",
    icon: Library, route: "entity",
    blurb: "Public library system or branch — free knowledge infrastructure.",
  },
};

/** Accept Lane A / dossier spellings ("mutual_aid", "Mutual Aid", "org"…). */
export function normalizeTypology(raw: unknown, fallback: Typology = "citizen"): Typology {
  const s = String(raw ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
  if ((TYPOLOGIES as readonly string[]).includes(s)) return s as Typology;
  const alias: Record<string, Typology> = {
    person: "citizen", resident: "citizen", user: "citizen", member: "citizen",
    "elected-official": "official", politician: "official", incumbent: "official",
    government: "agency", department: "agency", board: "agency", commission: "agency",
    org: "nonprofit", organization: "nonprofit", ngo: "nonprofit", charity: "nonprofit",
    company: "business", vendor: "business", contractor: "business",
    press: "media", outlet: "media", news: "media",
    labor: "union", "labor-union": "union",
    mutualaid: "mutual-aid", "mutual-aid-network": "mutual-aid",
    district: "school", university: "school", college: "school",
    reporter: "journalist", activist: "organizer",
  };
  return alias[s] ?? fallback;
}

export const typologyMeta = (raw: unknown, fallback?: Typology): TypologyMeta =>
  TYPOLOGY[normalizeTypology(raw, fallback)];

/* ------------------------------------------------------------------ */
/* Shared profile shapes (Lane A schemas, normalized)                  */
/* ------------------------------------------------------------------ */

export interface ProfileLink { label: string; url: string }

export interface PlanePosition {
  /** -1 Republican … +1 Democrat */
  x: number;
  /** -1 Conservative … +1 Progressive */
  y: number;
  /** 0–1; low confidence renders a wider uncertainty halo. */
  confidence?: number;
  basis?: string;
}

export interface RecordEntry {
  officialSlug: string;
  date: string;
  body: string;
  action: string;
  position: string;
  outcome: string;
  topic: string;
  sourceUrl?: string;
}

export interface UnifiedProfile {
  kind: "user" | "official" | "entity";
  slug: string;
  handle: string;
  name: string;
  typology: Typology;
  subtitle: string;
  photo?: string;
  photoCredit?: string;
  party?: string;
  level?: string;
  office?: string;
  state?: string;
  county?: string;
  city?: string;
  district?: string;
  tags: string[];
  bio: string;
  bioParas: string[];
  links: ProfileLink[];
  plane?: PlanePosition;
  termStart?: string;
  termEnd?: string;
  nextElection?: string;
  joined?: string;
  /** Extra label/value facts for the About tab (ally score, public route…). */
  facts: Array<[string, string]>;
  href: string;
  source: "national" | "gwinnett-dossier" | "gwinnett-officials" | "entity" | "user";
}

/* ------------------------------------------------------------------ */
/* Small shared helpers                                                */
/* ------------------------------------------------------------------ */

export const slugify = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const cleanHandle = (s: unknown): string =>
  String(s ?? "").trim().replace(/^@/, "").toLowerCase().replace(/[^a-z0-9._-]+/g, "-");

export const initials = (name: string): string =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";

export function normalizeLinks(raw: unknown): ProfileLink[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.flatMap((l: any) => {
      if (typeof l === "string") return /^https?:\/\//.test(l) ? [{ label: hostLabel(l), url: l }] : [];
      const url = l?.url ?? l?.href ?? "";
      return url ? [{ label: String(l?.label ?? l?.title ?? hostLabel(url)), url: String(url) }] : [];
    });
  }
  if (typeof raw === "object") {
    return Object.entries(raw as Record<string, unknown>).flatMap(([label, url]) =>
      typeof url === "string" && url ? [{ label, url }] : [],
    );
  }
  return [];
}

const hostLabel = (url: string): string => {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return "Link"; }
};

export function normalizeTags(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String).map((t) => t.trim()).filter(Boolean);
  if (typeof raw === "string") return raw.split(/[,;]/).map((t) => t.trim()).filter(Boolean);
  return [];
}

/** Plane coords may arrive as -1…1 or -100…100; confidence as 0–1, %, or word. */
export function normalizePlane(raw: any): PlanePosition | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : NaN);
  let x = num(raw.x), y = num(raw.y);
  if (Number.isNaN(x) || Number.isNaN(y)) return undefined;
  if (Math.abs(x) > 1) x /= 100;
  if (Math.abs(y) > 1) y /= 100;
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  let confidence: number | undefined;
  const c = raw.confidence;
  if (typeof c === "number") confidence = c > 1 ? c / 100 : c;
  else if (typeof c === "string") {
    const word: Record<string, number> = { high: 0.85, medium: 0.6, med: 0.6, low: 0.35 };
    confidence = word[c.toLowerCase()] ?? (parseFloat(c) > 1 ? parseFloat(c) / 100 : parseFloat(c));
  }
  if (confidence !== undefined && !Number.isFinite(confidence)) confidence = undefined;
  return {
    x: clamp(x), y: clamp(y),
    confidence: confidence === undefined ? undefined : clamp(confidence),
    basis: raw.basis ? String(raw.basis) : undefined,
  };
}

export const partyColor = (party?: string): string => {
  const p = (party ?? "").toLowerCase();
  if (p.startsWith("dem")) return "#6ea8ff";
  if (p.startsWith("rep")) return "#ff7a7a";
  if (p.startsWith("ind")) return "#e8c476";
  if (p.startsWith("lib")) return "#f0b27a";
  if (p.startsWith("gre")) return "#7fe3c3";
  if (p.startsWith("dsa") || p.includes("socialist")) return "#ff8fa3";
  return "#cdb8cc"; // nonpartisan / unknown
};

export const partyShort = (party?: string): string => {
  const p = (party ?? "").trim();
  if (!p) return "";
  const map: Record<string, string> = {
    democrat: "D", democratic: "D", republican: "R", independent: "I",
    libertarian: "L", green: "G", nonpartisan: "NP",
  };
  return map[p.toLowerCase()] ?? p.slice(0, 3).toUpperCase();
};

/** Quadrant name for a plane position, e.g. "Progressive · Democrat". */
export function quadrantLabel(pos: PlanePosition): string {
  const vertical = pos.y >= 0.15 ? "Progressive" : pos.y <= -0.15 ? "Conservative" : "Moderate";
  const horizontal = pos.x >= 0.15 ? "Democrat" : pos.x <= -0.15 ? "Republican" : "Center";
  return vertical === "Moderate" && horizontal === "Center"
    ? "Center"
    : `${vertical} · ${horizontal}`;
}

export const planeSummary = (pos: PlanePosition): string =>
  `${quadrantLabel(pos)} (x ${pos.x >= 0 ? "+" : ""}${pos.x.toFixed(2)}, y ${pos.y >= 0 ? "+" : ""}${pos.y.toFixed(2)}` +
  `${pos.confidence !== undefined ? `, confidence ${Math.round(pos.confidence * 100)}%` : ""})`;

export const locationLabel = (p: {
  city?: string; county?: string; state?: string; district?: string;
}): string =>
  [p.city, p.county ? `${p.county.replace(/ County$/i, "")} County` : "", p.state, p.district]
    .filter(Boolean).join(" · ");

export const formatDate = (raw?: string): string => {
  if (!raw) return "";
  const d = new Date(raw.length <= 10 ? `${raw}T12:00:00` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};
