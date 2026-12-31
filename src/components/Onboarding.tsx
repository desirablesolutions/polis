import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, AtSign, CheckCircle2, Hash, MapPin,
  PartyPopper, RotateCcw, Sparkles, UserRound,
} from 'lucide-react';
import { Badge, Button, GradientText, Input, Progress, SpotlightCard } from '../ui';
import { cn } from '../services/utils';
import { body, eyebrow, faint, h2, h3, muted, small } from './tokens';
import {
  PRE_AUTH_NOTE, TYPOLOGIES, clearProfile, filterLocales, loadProfile,
  markWelcomePending, saveProfile, typologyLabel,
  type Locales, type Profile,
} from '../services/local-store';
import { ChipInput, FieldShell, LocaleSelect, TYPOLOGY_ICONS } from './social/fields';

const STEPS = [
  { id: 'identity', label: 'Handle', icon: AtSign },
  { id: 'place', label: 'Place', icon: MapPin },
  { id: 'typology', label: 'Typology', icon: UserRound },
  { id: 'interests', label: 'Interests', icon: Hash },
] as const;

const HANDLE_RE = /^[a-z0-9_]{3,24}$/;

/**
 * /welcome onboarding: handle/name → state/county/city → typology →
 * interest tags. Saves a pre-auth profile on this device, syncs the shell
 * NodeCard, then redirects home with ?welcome=1 for the feed greeting.
 */
export default function Onboarding({
  locales,
  takenHandles = [],
}: {
  locales: Locales;
  takenHandles?: string[];
}) {
  const [step, setStep] = useState(0);
  const [existing, setExisting] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [state, setState] = useState('Georgia');
  const [county, setCounty] = useState('Gwinnett');
  const [city, setCity] = useState('');
  const [typology, setTypology] = useState<string>('citizen');
  const [interests, setInterests] = useState<string[]>([]);
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const p = loadProfile();
    if (!p) return;
    setExisting(p);
    setName(p.name);
    setHandle(p.handle);
    setState(p.state || 'Georgia');
    setCounty(p.county || 'Gwinnett');
    setCity(p.city);
    setTypology(p.typology || 'citizen');
    setInterests(p.interests ?? []);
  }, []);

  const cleanHandle = handle.trim().replace(/^@+/, '').toLowerCase();
  const handleError = !HANDLE_RE.test(cleanHandle)
    ? '3–24 characters: lowercase letters, numbers, underscores.'
    : takenHandles.includes(cleanHandle) && cleanHandle !== existing?.handle
      ? 'That handle is already on the seed roster — pick a variant. (Final claims happen at account launch.)'
      : undefined;
  const nameError = name.trim().length < 2 ? 'A display name neighbors can recognize.' : undefined;
  const placeError = !state ? 'Pick a state.' : !county ? 'Pick a county — that is the level that fixes most things.' : undefined;

  const stepValid = [!(handleError || nameError), !placeError, !!typology, true][step];
  const counties = useMemo(() => filterLocales(locales.counties, { state }), [locales, state]);
  const cities = useMemo(
    () => filterLocales(locales.cities, { state, county }),
    [locales, state, county],
  );

  const finish = () => {
    const saved = saveProfile({
      handle: cleanHandle,
      name: name.trim(),
      state,
      county,
      city,
      typology,
      interests,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setExisting(saved);
    markWelcomePending();
    setDone(true);
    // Spec: redirect home with welcome state. Short beat so the success
    // card is actually seen; the button below skips the wait.
    window.setTimeout(() => window.location.assign('/?welcome=1'), 1600);
  };

  if (done) {
    return (
      <SpotlightCard className="p-5 text-center sm:p-6">
        <PartyPopper size={26} strokeWidth={1.75} className="mx-auto text-polis-gold" aria-hidden />
        <h2 className={cn(h2, 'mt-2')}>
          Node online, <GradientText>{name.trim() || '@' + cleanHandle}</GradientText>
        </h2>
        <p className={cn(body, muted, 'mx-auto mt-1.5 max-w-[44ch]')}>
          @{cleanHandle} · {typologyLabel(typology)} ·{' '}
          {[city, county && `${county} County`, state].filter(Boolean).join(' · ')}
          {interests.length > 0 && <> · watching {interests.map((t) => '#' + t).join(' ')}</>}
        </p>
        <p className={cn(small, faint, 'mt-2')}>{PRE_AUTH_NOTE} Taking you home…</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button variant="primary" onClick={() => window.location.assign('/?welcome=1')}>
            Go to the agora <ArrowRight size={15} strokeWidth={1.75} aria-hidden />
          </Button>
          <Button onClick={() => window.location.assign('/raise')}>Raise your first action</Button>
        </div>
      </SpotlightCard>
    );
  }

  return (
    <SpotlightCard className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={eyebrow}>
          <Sparkles size={12} className="mr-1 inline" aria-hidden />
          {existing ? 'Update your node' : 'Set up your node'} · step {step + 1} of {STEPS.length}
        </p>
        <Badge tone="gold">pre-auth · this device</Badge>
      </div>

      <ol className="mt-3 flex items-center gap-1.5" aria-label="Onboarding progress">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const stateCls =
            i === step
              ? 'border-polis-gold/70 text-polis-gold'
              : i < step
                ? 'border-polis-teal/60 text-polis-teal'
                : 'border-polis-border text-polis-muted';
          return (
            <li key={s.id} className="flex-1">
              <button
                type="button"
                disabled={i > step}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => i < step && setStep(i)}
                className={cn(
                  'flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border bg-polis-surface px-2 py-1.5 text-[11.5px] font-bold transition motion-reduce:transition-none disabled:opacity-60',
                  stateCls,
                )}
              >
                {i < step ? (
                  <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden />
                ) : (
                  <Icon size={14} strokeWidth={1.75} aria-hidden />
                )}
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-3">
        <Progress value={((step + 1) / STEPS.length) * 100} label={`Onboarding step ${step + 1} of ${STEPS.length}`} />
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {step === 0 && (
          <>
            <div>
              <h2 className={h2}>Who is <GradientText>speaking?</GradientText></h2>
              <p className={cn(small, muted, 'mt-1')}>
                A handle neighbors can @mention and a name they can recognize at the microphone.
              </p>
            </div>
            <FieldShell label="Display name" htmlFor="welcome-name" error={touched ? nameError : undefined}>
              <Input
                id="welcome-name"
                value={name}
                placeholder="Arepo"
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
                aria-invalid={touched && !!nameError}
              />
            </FieldShell>
            <FieldShell
              label="Handle"
              htmlFor="welcome-handle"
              error={touched ? handleError : undefined}
              hint={cleanHandle ? `You will appear as @${cleanHandle}` : 'Lowercase, no spaces — this is your civic address'}
            >
              <span className="relative block">
                <AtSign
                  size={15}
                  strokeWidth={1.75}
                  aria-hidden
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-polis-gold"
                />
                <Input
                  id="welcome-handle"
                  value={handle}
                  placeholder="duluth_neighbor"
                  autoComplete="username"
                  autoCapitalize="none"
                  className="pl-10"
                  onChange={(e) => setHandle(e.target.value.replace(/\s+/g, '_'))}
                  aria-invalid={touched && !!handleError}
                />
              </span>
            </FieldShell>
          </>
        )}

        {step === 1 && (
          <>
            <div>
              <h2 className={h2}>Where do you <GradientText>audit from?</GradientText></h2>
              <p className={cn(small, muted, 'mt-1')}>
                POLIS routes by place: city → county → state. Your feed, deadlines, and
                raised actions key off this locale.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <LocaleSelect
                id="welcome-state"
                label="State"
                placeholder="Pick a state"
                value={state}
                options={locales.states}
                onChange={(v) => {
                  setState(v);
                  setCounty('');
                  setCity('');
                }}
              />
              <LocaleSelect
                id="welcome-county"
                label="County"
                placeholder="Pick a county"
                value={county}
                options={counties}
                onChange={(v) => {
                  setCounty(v);
                  setCity('');
                }}
              />
              <LocaleSelect
                id="welcome-city"
                label="City / place"
                placeholder="Pick a city"
                value={city}
                options={cities}
                onChange={setCity}
              />
            </div>
            {touched && placeError && (
              <p role="alert" className={cn(small, 'font-semibold text-polis-rose')}>{placeError}</p>
            )}
            <p className={cn(small, faint)}>
              No street address, ever. City + county is enough to route a stop sign to the right desk.
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <h2 className={h2}>What kind of <GradientText>node</GradientText> are you?</h2>
              <p className={cn(small, muted, 'mt-1')}>
                Your typology rides on every post as a badge, so readers know who is speaking.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Typology">
              {TYPOLOGIES.map((t) => {
                const Icon = TYPOLOGY_ICONS[t.id];
                const active = typology === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTypology(t.id)}
                    className={cn(
                      'flex items-start gap-3 rounded-2xl border bg-polis-surface p-3.5 text-left transition motion-reduce:transition-none',
                      active
                        ? 'border-polis-gold/70 shadow-[0_8px_28px_rgba(232,196,118,0.14)]'
                        : 'border-polis-border hover:border-polis-rose/50',
                    )}
                  >
                    <span
                      className={cn(
                        'grid size-9 shrink-0 place-items-center rounded-full border',
                        active ? 'border-polis-gold/60 text-polis-gold' : 'border-polis-border text-polis-rose',
                      )}
                    >
                      {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden />}
                    </span>
                    <span className="min-w-0">
                      <span className={cn(h3, 'block')}>{t.label}</span>
                      <span className={cn(small, muted, 'mt-0.5 block')}>{t.blurb}</span>
                    </span>
                    {active && <CheckCircle2 size={16} strokeWidth={1.75} className="ml-auto shrink-0 text-polis-gold" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h2 className={h2}>What are you <GradientText>watching?</GradientText></h2>
              <p className={cn(small, muted, 'mt-1')}>
                Interest tags fill your Watching tab. Pick a few — you can change them any time.
              </p>
            </div>
            <ChipInput
              id="welcome-interests"
              label="Interest tags"
              prefix="#"
              placeholder="budget, libraries, transit…"
              values={interests}
              onChange={setInterests}
              suggestions={locales.tags}
              max={10}
            />
            <div className="rounded-2xl border border-polis-border bg-polis-surface p-3.5">
              <p className={eyebrow}>Your node, in one line</p>
              <p className={cn(body, 'mt-1.5')}>
                <strong>{name.trim() || 'Your name'}</strong>{' '}
                <span className={faint}>@{cleanHandle || 'handle'}</span> · {typologyLabel(typology)} ·{' '}
                {[city, county && `${county} County`, state].filter(Boolean).join(' · ') || 'place not set'}
                {interests.length > 0 && (
                  <span className="text-polis-gold"> · {interests.map((t) => '#' + t).join(' ')}</span>
                )}
              </p>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-polis-border pt-4">
        {step > 0 ? (
          <Button onClick={() => setStep(step - 1)}>
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden /> Back
          </Button>
        ) : existing ? (
          <Button
            variant="ghost"
            onClick={() => {
              clearProfile();
              setExisting(null);
              setName('');
              setHandle('');
              setInterests([]);
            }}
          >
            <RotateCcw size={15} strokeWidth={1.75} aria-hidden /> Clear saved node
          </Button>
        ) : (
          <span className={cn(small, faint)}>Two minutes, tops.</span>
        )}
        {step < STEPS.length - 1 ? (
          <Button
            variant="primary"
            onClick={() => {
              setTouched(true);
              if (stepValid) {
                setTouched(false);
                setStep(step + 1);
              }
            }}
          >
            Continue <ArrowRight size={15} strokeWidth={1.75} aria-hidden />
          </Button>
        ) : (
          <Button variant="primary" onClick={finish}>
            <PartyPopper size={15} strokeWidth={1.75} aria-hidden />
            {existing ? 'Save node' : 'Join the agora'}
          </Button>
        )}
      </div>
      <p className={cn(small, faint, 'mt-3')}>{PRE_AUTH_NOTE}</p>
    </SpotlightCard>
  );
}
