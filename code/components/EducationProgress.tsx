import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, CircleHelp,
  Clock, GraduationCap, RotateCcw, Search, Trophy, XCircle,
} from 'lucide-react';
import { Badge, Button, EmptyState, Progress, SearchInput, SpotlightCard } from '../ui';
import { cn } from '../services/utils';
import { body, card, chip, chipGold, chipTeal, eyebrow, faint, grid2, h2, h3, link, mono, muted, small } from './tokens';
import {
  PRE_AUTH_NOTE, loadProgress, moduleProgressPct, onLocalChange,
  recordQuiz, setLessonComplete,
  type EducationModule, type EducationProgress as ProgressState, type Lesson,
} from '../services/local-store';

const EMPTY: ProgressState = { completedLessons: {}, quiz: {} };

function useProgress(): ProgressState {
  const [progress, setProgress] = useState<ProgressState>(EMPTY);
  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    sync();
    return onLocalChange(sync);
  }, []);
  return progress;
}

/* ------------------------------------------------------------- index view */

/**
 * /education index island: module grid with persisted progress bars plus a
 * glossary search across every lesson's key terms.
 */
export function EducationIndex({ modules = [] }: { modules?: EducationModule[] }) {
  const progress = useProgress();
  const [query, setQuery] = useState('');

  const totalLessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const doneLessons = modules.reduce(
    (n, m) =>
      n + (progress.completedLessons[m.slug] ?? []).filter((s) => m.lessons.some((l) => l.slug === s)).length,
    0,
  );
  const overall = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;

  const glossary = useMemo(() => {
    const rows: Array<{ term: string; definition?: string; module: string; moduleSlug: string; lesson: string }> = [];
    const seen = new Set<string>();
    for (const m of modules) {
      for (const l of m.lessons) {
        for (const k of l.keyTerms) {
          const key = k.term.toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          rows.push({ term: k.term, definition: k.definition, module: m.title, moduleSlug: m.slug, lesson: l.title });
        }
      }
    }
    return rows.sort((a, b) => a.term.localeCompare(b.term));
  }, [modules]);

  const q = query.trim().toLowerCase();
  const glossaryHits = q
    ? glossary.filter(
        (g) =>
          g.term.toLowerCase().includes(q) ||
          g.definition?.toLowerCase().includes(q) ||
          g.module.toLowerCase().includes(q),
      )
    : glossary;

  if (!modules.length) {
    return (
      <EmptyState
        title="Civics micro-course is assembling"
        body="Modules land with the education dataset. Until then, the glossary and progress tracking are ready and waiting on this device."
        action={<a href="/raise" className={link}>Raise an action instead</a>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <SpotlightCard className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={eyebrow}>
            <GraduationCap size={12} className="mr-1 inline" aria-hidden /> Your progress
          </p>
          <span className={cn(mono, small, faint)}>
            {doneLessons}/{totalLessons} lessons · {overall}%
          </span>
        </div>
        <div className="mt-2.5">
          <Progress value={overall} label={`Overall civics progress ${overall} percent`} />
        </div>
        <p className={cn(small, muted, 'mt-2')}>
          {overall === 100
            ? 'Course complete. You know where the money, the meetings, and the levers are — go route somebody.'
            : overall > 0
              ? 'Momentum counts. One lesson is a coffee; one quiz is a receipt.'
              : 'Start anywhere. Each module is a few minutes and ends with a quiz you can actually use at a microphone.'}
        </p>
        <p className={cn(small, faint, 'mt-1')}>{PRE_AUTH_NOTE}</p>
      </SpotlightCard>

      <section aria-label="Civics modules" className={grid2}>
        {modules.map((m, i) => {
          const pct = moduleProgressPct(m, progress);
          const done = (progress.completedLessons[m.slug] ?? []).length;
          return (
            <article key={m.slug} className={cn(card, 'flex flex-col')}>
              <div className="flex items-center justify-between gap-2">
                <span className={cn(mono, small, 'text-polis-gold')}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {pct === 100 ? (
                  <Badge tone="teal"><Trophy size={11} aria-hidden /> complete</Badge>
                ) : pct > 0 ? (
                  <Badge tone="gold">in progress</Badge>
                ) : (
                  <Badge>not started</Badge>
                )}
              </div>
              <h3 className={cn(h3, 'mt-2')}>
                <a href={`/education/${m.slug}`} className="underline-offset-4 hover:text-polis-rose hover:underline">
                  {m.title}
                </a>
              </h3>
              {m.summary && <p className={cn(small, muted, 'mt-1 flex-1')}>{m.summary}</p>}
              <p className={cn(small, faint, 'mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1')}>
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} strokeWidth={1.75} aria-hidden /> {m.minutes} min
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen size={12} strokeWidth={1.75} aria-hidden /> {m.lessons.length}{' '}
                  {m.lessons.length === 1 ? 'lesson' : 'lessons'}
                </span>
                <span className={mono}>{done}/{m.lessons.length} done</span>
              </p>
              <div className="mt-2.5">
                <Progress value={pct} label={`${m.title} progress ${pct} percent`} />
              </div>
              <a
                href={`/education/${m.slug}`}
                className={cn(link, small, 'mt-3 inline-flex items-center gap-1 self-start')}
              >
                {pct === 100 ? 'Review module' : pct > 0 ? 'Continue module' : 'Start module'}
                <ArrowRight size={13} strokeWidth={1.75} aria-hidden />
              </a>
            </article>
          );
        })}
      </section>

      <section aria-label="Civics glossary" className={card}>
        <p className={eyebrow}>
          <Search size={12} className="mr-1 inline" aria-hidden /> Glossary
        </p>
        <h2 className={cn(h2, 'mt-1')}>Words they hope you <em className="font-serif italic font-normal text-polis-rose">won't look up</em></h2>
        <p className={cn(small, muted, 'mt-1')}>
          Every key term from every lesson, searchable. {glossary.length} terms and counting.
        </p>
        <div className="mt-3">
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search quorum, millage, preemption…"
            aria-label="Search the civics glossary"
          />
        </div>
        <p className={cn(small, faint, 'mt-2')} aria-live="polite">
          {glossaryHits.length} {glossaryHits.length === 1 ? 'term' : 'terms'}
          {q && <> matching “{query.trim()}”</>}
        </p>
        {glossaryHits.length ? (
          <dl className="mt-2 flex flex-col divide-y divide-[color:var(--polis-border)]">
            {glossaryHits.slice(0, 60).map((g) => (
              <div key={g.term} className="py-2.5">
                <dt className="text-[13.5px] font-bold">
                  {g.term}{' '}
                  <a href={`/education/${g.moduleSlug}`} className={cn(chipGold, 'ml-1 align-middle')}>
                    {g.module}
                  </a>
                </dt>
                {g.definition ? (
                  <dd className={cn(small, muted, 'mt-0.5')}>{g.definition}</dd>
                ) : (
                  <dd className={cn(small, faint, 'mt-0.5')}>
                    Defined in “{g.lesson}” — open the module for the full context.
                  </dd>
                )}
              </div>
            ))}
          </dl>
        ) : (
          <p className={cn(small, muted, 'mt-3')}>
            No term matches yet. Try a shorter fragment — or raise it as a question in the agora.
          </p>
        )}
        {glossaryHits.length > 60 && (
          <p className={cn(small, faint, 'mt-2')}>Showing first 60 — narrow the search to see the rest.</p>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------ module view */

function QuizBlock({ moduleSlug, lesson }: { moduleSlug: string; lesson: Lesson }) {
  const progress = useProgress();
  const saved = progress.quiz[`${moduleSlug}/${lesson.slug}`];
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const quiz = lesson.quiz;
  if (!quiz || !quiz.options.length) return null;

  const shownPick = picked ?? saved?.picked ?? null;
  const isCorrect = shownPick === quiz.answerIndex;
  const revealed = checked || (!!saved && picked === null);

  return (
    <fieldset className="mt-3 rounded-2xl border border-polis-border bg-polis-surface p-3.5">
      <legend className={cn(eyebrow, 'px-1')}>
        <CircleHelp size={12} className="mr-1 inline" aria-hidden /> Check yourself
      </legend>
      <p className={cn(body, 'font-semibold')}>{quiz.q}</p>
      <div className="mt-2.5 flex flex-col gap-1.5" role="radiogroup" aria-label={quiz.q}>
        {quiz.options.map((option, i) => {
          const active = shownPick === i;
          const correctOption = revealed && i === quiz.answerIndex;
          const wrongPick = revealed && active && i !== quiz.answerIndex;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setPicked(i);
                setChecked(false);
              }}
              className={cn(
                'flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[13px] font-medium transition motion-reduce:transition-none',
                correctOption
                  ? 'border-polis-teal/70 text-polis-teal'
                  : wrongPick
                    ? 'border-polis-rose/70 text-polis-rose'
                    : active
                      ? 'border-polis-gold/70'
                      : 'border-polis-border hover:border-polis-rose/50',
              )}
            >
              <span className={cn(mono, 'grid size-6 shrink-0 place-items-center rounded-full border border-current text-[11px]')}>
                {String.fromCharCode(65 + i)}
              </span>
              <span className="min-w-0 flex-1">{option}</span>
              {correctOption && <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden />}
              {wrongPick && <XCircle size={16} strokeWidth={1.75} aria-hidden />}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          disabled={picked === null}
          onClick={() => {
            if (picked === null) return;
            recordQuiz(moduleSlug, lesson.slug, picked, picked === quiz.answerIndex);
            if (picked === quiz.answerIndex) setLessonComplete(moduleSlug, lesson.slug, true);
            setChecked(true);
          }}
        >
          Check answer
        </Button>
        {revealed && (
          <span role="status" className={cn(small, 'font-bold', isCorrect ? 'text-polis-teal' : 'text-polis-rose')}>
            {isCorrect ? 'Correct — lesson marked complete.' : 'Not quite — the explanation is the lesson.'}
          </span>
        )}
      </div>
      {revealed && quiz.explain && (
        <p className={cn(small, muted, 'mt-2.5 rounded-xl border border-polis-border px-3 py-2')}>
          <strong className="text-[color:var(--polis-text)]">Why: </strong>
          {quiz.explain}
        </p>
      )}
    </fieldset>
  );
}

/**
 * /education/[module] island: lessons, key terms, interactive quiz with
 * explanation, mark-complete, and persisted progress.
 */
export function ModulePlayer({
  module: mod,
  nextModule,
}: {
  module: EducationModule;
  nextModule?: { slug: string; title: string } | null;
}) {
  const progress = useProgress();
  const pct = moduleProgressPct(mod, progress);
  const doneSet = new Set(progress.completedLessons[mod.slug] ?? []);

  return (
    <div className="flex flex-col gap-4">
      <SpotlightCard className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={eyebrow}>
            <GraduationCap size={12} className="mr-1 inline" aria-hidden /> Module progress
          </p>
          <span className={cn(mono, small, faint)}>
            {doneSet.size}/{mod.lessons.length} lessons · {pct}%
          </span>
        </div>
        <div className="mt-2.5">
          <Progress value={pct} label={`${mod.title} progress ${pct} percent`} />
        </div>
        {pct === 100 ? (
          <p role="status" className={cn(small, 'mt-2 flex items-center gap-1.5 font-bold text-polis-teal')}>
            <Trophy size={14} strokeWidth={1.75} aria-hidden />
            Module complete. Teach it to one neighbor and it compounds.
          </p>
        ) : (
          <p className={cn(small, muted, 'mt-2')}>
            Read a lesson, answer its quiz, mark it complete. Progress persists on this device.
          </p>
        )}
      </SpotlightCard>

      {mod.lessons.map((lesson, i) => {
        const done = doneSet.has(lesson.slug);
        const paragraphs = lesson.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
        return (
          <article key={lesson.slug} id={lesson.slug} className={card} aria-label={lesson.title}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={eyebrow}>
                Lesson {i + 1} of {mod.lessons.length}
              </p>
              {done ? (
                <span className={chipTeal}>
                  <CheckCircle2 size={11} aria-hidden /> complete
                </span>
              ) : (
                <span className={chip}>not yet</span>
              )}
            </div>
            <h2 className={cn(h2, 'mt-1.5')}>{lesson.title}</h2>
            <div className="mt-2 flex flex-col gap-2.5">
              {(paragraphs.length ? paragraphs : [lesson.body]).map((p, n) => (
                <p key={n} className={cn(body, muted)}>{p}</p>
              ))}
            </div>

            {lesson.keyTerms.length > 0 && (
              <div className="mt-3">
                <p className={cn(small, faint, 'font-bold uppercase tracking-[0.12em]')}>Key terms</p>
                <dl className="mt-1.5 flex flex-col gap-1.5">
                  {lesson.keyTerms.map((k) => (
                    <div key={k.term} className="flex flex-wrap items-baseline gap-x-2">
                      <dt className={chipGold}>{k.term}</dt>
                      {k.definition && <dd className={cn(small, muted)}>{k.definition}</dd>}
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <QuizBlock moduleSlug={mod.slug} lesson={lesson} />

            <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-polis-border pt-3">
              {done ? (
                <Button size="sm" onClick={() => setLessonComplete(mod.slug, lesson.slug, false)}>
                  <RotateCcw size={14} strokeWidth={1.75} aria-hidden /> Mark not complete
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setLessonComplete(mod.slug, lesson.slug, true)}
                >
                  <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden /> Mark lesson complete
                </Button>
              )}
              <span className={cn(small, faint)}>Saved on this device only.</span>
            </div>
          </article>
        );
      })}

      <nav aria-label="Module navigation" className="flex flex-wrap items-center justify-between gap-2">
        <a href="/education" className={cn(link, small, 'inline-flex items-center gap-1')}>
          <ArrowLeft size={13} strokeWidth={1.75} aria-hidden /> All modules
        </a>
        {nextModule && (
          <a href={`/education/${nextModule.slug}`} className={cn(link, small, 'inline-flex items-center gap-1')}>
            Next: {nextModule.title} <ArrowRight size={13} strokeWidth={1.75} aria-hidden />
          </a>
        )}
      </nav>
      <p className={cn(small, faint)}>{PRE_AUTH_NOTE}</p>
    </div>
  );
}

export default function EducationProgress({ modules = [] }: { modules?: EducationModule[] }) {
  return <EducationIndex modules={modules} />;
}
