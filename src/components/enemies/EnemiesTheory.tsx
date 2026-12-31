/**
 * /enemies/theory — the editorial lens, labelled as such: deconstruction of
 * the "enemy of the people" binary, and a Marxist account of systematic
 * integration and community resource distribution. This page is Arepo's
 * stated framing; it is opinion and theory, kept visibly separate from the
 * tiered evidence on the case files.
 */
import { BookOpen, HeartHandshake, Sprout } from 'lucide-react';
import { body, card, chip, h2, h3, muted, small } from './shared';
import { LincolnIcon } from './LincolnIcon';

const GOALS: [string, string][] = [
  ['Repair before punishment', 'Restitution, reform, and restored commons outrank retribution in every remedy this site argues for.'],
  ['Resources to the community', 'Wealth extracted from a place returns to it: housing, care, transit, libraries, and the unglamorous infrastructure of a livable life.'],
  ['Power made answerable', 'No actor — official, corporation, platform — exercises infrastructural power without a public record, a reply channel, and a removal route.'],
  ['Alternatives, not just accusations', 'Every dependence mapped here argues for a public or cooperative alternative that makes leaving cheap and staying a choice.'],
  ['Grace as method', 'People can change sides in the story. Exoneration and reform are published as prominently as harm, because the goal is a cured commons, not a permanent caste of the condemned.'],
];

export default function EnemiesTheory() {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section className={card} aria-label="Editorial lens disclosure">
        <p className="flex flex-wrap items-center gap-2">
          <span className={`${chip} text-polis-gold`}><BookOpen size={12} aria-hidden /> Editorial lens — labelled opinion</span>
          <span className={chip}>Not evidence</span>
        </p>
        <p className={`${body} ${muted} mt-2`}>
          This page states <strong>Arepo’s editorial lens</strong> for “Enemies of the People” —
          the theory that decides what gets investigated and what remedies get argued for. It is
          printed openly so readers can discount it where they disagree. It never tiers a claim:
          evidence on the case files stands or falls by the{' '}
          <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/methodology">methodology</a>,
          and a subject’s reply outranks this page every time.
        </p>
      </section>

      <section className={card} aria-label="Deconstruction">
        <h2 className={h2}>Deconstructing “enemy of the people”</h2>
        <div className={`${body} ${muted} mt-1 flex flex-col gap-2`}>
          <p>
            The phrase arrives with a binary already built in: <em>the people</em>, pure and
            unified, against <em>the enemy</em>, alien and removable. Deconstruction asks what
            that binary hides. “The people” is never one thing — it is tenants and landlords,
            patients and insurers, the policed and the police, often in the same body on the same
            day. And the “enemy” is rarely an outsider: the conduct filed here is usually
            performed by the system’s own officers, vendors, and platforms, in daylight, under
            colour of law or contract.
          </p>
          <p>
            So this site reads the phrase against itself. The enemy is not a kind of person; it is
            a <strong>relation</strong> — a pattern in which power extracts from the commons and
            answers to no one. Relations can be ended without ending people. That is why the
            typology on the <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/graph">complex plane</a> assigns
            roles (antagonist, deuteragonist, chorus, foil) rather than essences: a role is
            something an actor can stop playing, and the file records it when they do.
          </p>
          <p>
            The supplement matters too: every dossier here is paired with its reply, its
            exoneration route, and its remedy. A list of enemies without those is a purge list.
            With them, it is an instrument of repair — closer to a surgeon’s chart than a
            prosecutor’s wall.
          </p>
        </div>
      </section>

      <section className={card} aria-label="Marxist systematic integration">
        <h2 className={h2}>Systematic integration &amp; community resource distribution</h2>
        <div className={`${body} ${muted} mt-1 flex flex-col gap-2`}>
          <p>
            The materialist half of the lens: harm at scale is rarely a villain’s improvisation.
            It is a <strong>system integrating itself</strong> — budgets, contracts, platforms,
            and professional norms meshing so that extraction looks like procedure and no single
            hand feels responsible. A Marxist reading follows the resources: who produces value,
            who captures it, whose rent, wages, data, and attention fund whose accumulation, and
            which public goods were enclosed to make the capture possible.
          </p>
          <p>
            “Systematic integration” is therefore the remedy as well as the diagnosis: deliberately
            re-integrating what enclosure split apart — housing with care, transit with work,
            data with the people it describes, municipal systems with public ownership — and
            distributing community resources by need and democratic decision rather than by
            purchasing power. The <a className="font-semibold text-polis-rose underline-offset-4 hover:underline" href="/enemies/influence">influence graph</a> is
            this theory made measurable: dependence is enclosure you can plot, and every point in
            the top-right corner is an argument for a public alternative.
          </p>
          <p>
            Readers need not share this lens to use the dossiers. The claims, tiers, and replies
            are checkable without it — that separation is the point of labelling the theory here,
            in one place, instead of smuggling it into the evidence.
          </p>
        </div>
      </section>

      <section className={card} aria-label="Community goals">
        <h2 className={h2}><Sprout size={16} aria-hidden className="mr-1.5 inline text-polis-teal" />Community goals</h2>
        <dl className="mt-3 flex flex-col gap-3">
          {GOALS.map(([term, def]) => (
            <div key={term}>
              <dt className={h3}>{term}</dt>
              <dd className={`${body} ${muted} mt-0.5`}>{def}</dd>
            </div>
          ))}
        </dl>
        <p className={`${small} ${muted} mt-4 flex items-start gap-2 border-t border-polis-border pt-3`}>
          <span className="shrink-0 text-polis-gold"><LincolnIcon size={20} /></span>
          <span>
            <HeartHandshake size={13} aria-hidden className="mr-1 inline text-polis-teal" />
            “With malice toward none, with charity for all” is the operating instruction, not the
            decoration: bind up wounds, including the ones the filing itself might cause, and
            measure every case by whether the commons is more whole after it than before.
          </span>
        </p>
      </section>
    </div>
  );
}
