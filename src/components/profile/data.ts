/**
 * Lane B profile data layer — SERVER ONLY (imported from .astro pages).
 *
 * Lane A owns the national datasets (officials-national / records / entities /
 * users / locales). They are loaded with import.meta.glob so this lane builds
 * whether or not Lane A's files have landed yet, and picks them up the moment
 * they do. Existing Gwinnett data (dossiers.json people/orgs + officials.json)
 * is merged in, deduped by slug — national entries win on collision, Gwinnett
 * facts (ally score, public route, dossier excerpt) enrich the survivor.
 *
 * Never import this from a client island: it would bundle every dossier.
 * Islands receive slim serialized props from the pages instead.
 */
import { officials as gwinnettOfficials, orgs, paras, people } from "../../services/data";
import {
  cleanHandle,
  locationLabel,
  normalizeLinks,
  normalizePlane,
  normalizeTags,
  normalizeTypology,
  slugify,
  type RecordEntry,
  type UnifiedProfile,
} from "../../services/typology";

const mods = import.meta.glob("../../data/*.json", { eager: true }) as Record<
  string,
  { default: any }
>;

const dataset = (name: string, key: string): any[] => {
  const raw = mods[`../../data/${name}.json`]?.default;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw[key])) return raw[key];
  const firstArray = Object.values(raw).find(Array.isArray);
  return (firstArray as any[]) ?? [];
};

const str = (v: unknown): string | undefined => {
  const s = v === undefined || v === null ? "" : String(v).trim();
  return s || undefined;
};

const bioParas = (bio: string): string[] =>
  bio.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

/* ---------------- officials: national + Gwinnett union ---------------- */

function nationalOfficial(o: any): UnifiedProfile {
  const slug = slugify(str(o.slug) ?? str(o.name) ?? "official");
  const bio = str(o.bio) ?? "";
  const profile: UnifiedProfile = {
    kind: "official",
    slug,
    handle: cleanHandle(o.handle) || slug,
    name: str(o.name) ?? slug,
    typology: normalizeTypology(o.typology, "official"),
    subtitle: "",
    photo: str(o.photo),
    photoCredit: str(o.photoCredit ?? o.photo_credit),
    party: str(o.party),
    level: str(o.level),
    office: str(o.office ?? o.role),
    state: str(o.state),
    county: str(o.county),
    city: str(o.city),
    district: str(o.district),
    tags: normalizeTags(o.tags),
    bio,
    bioParas: bioParas(bio),
    links: normalizeLinks(o.links),
    plane: normalizePlane(o.plane),
    termStart: str(o.termStart ?? o.term_start),
    termEnd: str(o.termEnd ?? o.term_end),
    nextElection: str(o.nextElection ?? o.next_election),
    facts: [],
    href: `/official/${slug}`,
    source: "national",
  };
  profile.subtitle = [profile.office, locationLabel(profile)].filter(Boolean).join(" · ");
  return profile;
}

function gwinnettOfficial(p: any, fromDossier: boolean): UnifiedProfile {
  const slug = slugify(str(p.slug) ?? str(p.name) ?? "official");
  const route = str(p.public_route);
  const bio = str(p.stance_signals) ?? "";
  const excerpt = fromDossier && p.dossier_text
    ? paras(String(p.dossier_text)).slice(0, 6).map((t: string) => (t.length > 900 ? `${t.slice(0, 900)}…` : t))
    : [];
  const facts: Array<[string, string]> = [];
  if (p.ally_score_1_5 !== undefined && p.ally_score_1_5 !== "") {
    facts.push(["Ally score", `${p.ally_score_1_5}/5${p.ally_label ? ` — ${p.ally_label}` : ""}`]);
  }
  if (route) facts.push(["Public route", route]);
  const profile: UnifiedProfile = {
    kind: "official",
    slug,
    handle: slug,
    name: str(p.name) ?? slug,
    typology: "official",
    subtitle: "",
    level: str(p.level) ?? "county",
    office: str(p.role),
    state: "GA",
    county: "Gwinnett",
    district: str(p.district),
    tags: ["gwinnett", str(p.level) ?? "county"].filter(Boolean) as string[],
    bio,
    bioParas: excerpt.length ? excerpt : bioParas(bio),
    links: route && /^https?:\/\//.test(route) ? [{ label: "Official site", url: route }] : [],
    termEnd: str(p.term_ends),
    nextElection: str(p.next_election),
    facts,
    href: `/official/${slug}`,
    source: fromDossier ? "gwinnett-dossier" : "gwinnett-officials",
  };
  profile.subtitle = [profile.office, profile.district, "Gwinnett County, GA"]
    .filter(Boolean).join(" · ");
  return profile;
}

function buildOfficials(): UnifiedProfile[] {
  const bySlug = new Map<string, UnifiedProfile>();
  // Lowest precedence first; later (richer / national) entries overwrite,
  // carrying Gwinnett facts forward when a national record replaces one.
  for (const o of gwinnettOfficials as any[]) {
    const p = gwinnettOfficial(o, false);
    if (!bySlug.has(p.slug)) bySlug.set(p.slug, p);
  }
  for (const p of people as any[]) {
    const profile = gwinnettOfficial(p, true);
    const prev = bySlug.get(profile.slug);
    bySlug.set(profile.slug, prev ? { ...prev, ...profile, level: profile.level ?? prev.level } : profile);
  }
  for (const o of dataset("officials-national", "officials")) {
    const profile = nationalOfficial(o);
    const prev = bySlug.get(profile.slug);
    bySlug.set(profile.slug, prev
      ? {
          ...profile,
          facts: [...profile.facts, ...prev.facts],
          bioParas: profile.bioParas.length ? profile.bioParas : prev.bioParas,
          tags: [...new Set([...profile.tags, ...prev.tags])],
          nextElection: profile.nextElection ?? prev.nextElection,
        }
      : profile);
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const officials: UnifiedProfile[] = buildOfficials();
export const officialBySlug = new Map(officials.map((o) => [o.slug, o]));

/* ---------------- records (5-year) ---------------- */

export const records: RecordEntry[] = dataset("records", "records").map((r: any) => ({
  officialSlug: slugify(str(r.officialSlug ?? r.official_slug ?? r.slug) ?? ""),
  date: str(r.date) ?? "",
  body: str(r.body) ?? "",
  action: str(r.action) ?? "",
  position: str(r.position) ?? "",
  outcome: str(r.outcome) ?? "",
  topic: str(r.topic) ?? "General",
  sourceUrl: str(r.sourceUrl ?? r.source_url ?? r.source),
}));

export const recordsFor = (slug: string): RecordEntry[] =>
  records
    .filter((r) => r.officialSlug === slug)
    .sort((a, b) => b.date.localeCompare(a.date));

/* ---------------- entities: Lane A + Gwinnett org dossiers ---------------- */

function buildEntities(): UnifiedProfile[] {
  const bySlug = new Map<string, UnifiedProfile>();
  for (const org of orgs as any[]) {
    const slug = slugify(str(org.slug) ?? str(org.title) ?? "entity");
    const name = (str(org.title) ?? slug).replace(/\s*\([^)]*\)\s*$/, "");
    const excerpt = org.text
      ? paras(String(org.text)).slice(0, 5).map((t: string) => (t.length > 900 ? `${t.slice(0, 900)}…` : t))
      : [];
    bySlug.set(slug, {
      kind: "entity", slug, handle: slug, name,
      typology: "nonprofit",
      subtitle: "Gwinnett County, GA",
      state: "GA", county: "Gwinnett",
      tags: ["gwinnett"],
      bio: excerpt[0] ?? "", bioParas: excerpt,
      links: [], facts: [["Source", "POLIS Gwinnett org dossier, 2026-12-29"]],
      href: `/entity/${slug}`, source: "entity",
    });
  }
  for (const e of dataset("entities", "entities")) {
    const slug = slugify(str(e.slug) ?? str(e.name) ?? "entity");
    const bio = str(e.bio) ?? "";
    const profile: UnifiedProfile = {
      kind: "entity", slug,
      handle: cleanHandle(e.handle) || slug,
      name: str(e.name) ?? slug,
      typology: normalizeTypology(e.typology, "nonprofit"),
      subtitle: "",
      photo: str(e.photo), photoCredit: str(e.photoCredit ?? e.photo_credit),
      state: str(e.state), county: str(e.county), city: str(e.city),
      tags: normalizeTags(e.tags),
      bio, bioParas: bioParas(bio),
      links: normalizeLinks(e.links),
      facts: [], href: `/entity/${slug}`, source: "entity",
    };
    profile.subtitle = locationLabel(profile);
    const prev = bySlug.get(slug);
    bySlug.set(slug, prev
      ? { ...profile, bioParas: profile.bioParas.length ? profile.bioParas : prev.bioParas,
          tags: [...new Set([...profile.tags, ...prev.tags])] }
      : profile);
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const entities: UnifiedProfile[] = buildEntities();

/* ---------------- users ---------------- */

export const users: UnifiedProfile[] = dataset("users", "users").map((u: any) => {
  const handle = cleanHandle(u.handle ?? u.slug ?? u.name) || "citizen";
  const bio = str(u.bio) ?? "";
  const profile: UnifiedProfile = {
    kind: "user", slug: handle, handle,
    name: str(u.name) ?? handle,
    typology: normalizeTypology(u.typology, "citizen"),
    subtitle: "",
    photo: str(u.photo ?? u.avatar),
    state: str(u.state), county: str(u.county), city: str(u.city),
    tags: normalizeTags(u.tags),
    bio, bioParas: bioParas(bio),
    links: normalizeLinks(u.links),
    joined: str(u.joined),
    facts: [], href: `/u/${handle}`, source: "user",
  };
  profile.subtitle = locationLabel(profile);
  return profile;
});

/* ---------------- directory + plane projections (slim, serializable) ---------------- */

export interface DirectoryEntry {
  href: string;
  name: string;
  handle: string;
  typology: UnifiedProfile["typology"];
  kind: UnifiedProfile["kind"];
  subtitle: string;
  state?: string;
  city?: string;
  county?: string;
  party?: string;
  level?: string;
  photo?: string;
  tags: string[];
}

const toEntry = (p: UnifiedProfile): DirectoryEntry => ({
  href: p.href, name: p.name, handle: p.handle, typology: p.typology, kind: p.kind,
  subtitle: p.subtitle, state: p.state, city: p.city, county: p.county,
  party: p.party, level: p.level, photo: p.photo, tags: p.tags,
});

export const directoryEntries: DirectoryEntry[] = [
  ...officials.map(toEntry),
  ...entities.map(toEntry),
  ...users.map(toEntry),
];

export interface PlanePoint {
  slug: string;
  name: string;
  office?: string;
  party?: string;
  level?: string;
  state?: string;
  photo?: string;
  x: number;
  y: number;
  confidence?: number;
  basis?: string;
}

export const planePoints: PlanePoint[] = officials
  .filter((o) => o.plane)
  .map((o) => ({
    slug: o.slug, name: o.name, office: o.office, party: o.party,
    level: o.level, state: o.state, photo: o.photo,
    x: o.plane!.x, y: o.plane!.y,
    confidence: o.plane!.confidence, basis: o.plane!.basis,
  }));

export const unplottedOfficials = officials.length - planePoints.length;
