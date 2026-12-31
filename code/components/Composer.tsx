import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { CheckCircle2, Eye, Megaphone, PenLine } from 'lucide-react';
import { Badge, Button, GradientText, Input, SpotlightCard, Textarea } from '../ui';
import { cn } from '../services/utils';
import { eyebrow, faint, h2, h3, mono, muted, small } from './tokens';
import {
  POST_CATEGORIES, PRE_AUTH_NOTE, addLocalPost, filterLocales, loadProfile,
  newPostId, onLocalChange, type Locales, type Post, type Profile,
} from '../services/local-store';
import PostCard from './social/PostCard';
import { CATEGORY_ICONS, ChipInput, FieldShell, LocaleSelect } from './social/fields';

type Values = {
  title: string;
  body: string;
  category: string;
  state: string;
  county: string;
  city: string;
  tags: string[];
  mentions: string[];
};

/**
 * Raise Action composer (TanStack Form). Validates, previews live as a
 * PostCard, then posts to the local feed on this device — honestly labeled
 * pre-auth until accounts + a posting backend exist.
 */
export default function Composer({
  locales,
  mentionSuggestions = [],
}: {
  locales: Locales;
  mentionSuggestions?: string[];
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posted, setPosted] = useState<Post | null>(null);

  useEffect(() => {
    const sync = () => setProfile(loadProfile());
    sync();
    return onLocalChange(sync);
  }, []);

  const form = useForm({
    defaultValues: {
      title: '',
      body: '',
      category: 'infrastructure',
      state: 'Georgia',
      county: 'Gwinnett',
      city: '',
      tags: [] as string[],
      mentions: [] as string[],
    } satisfies Values,
    onSubmit: async ({ value }) => {
      const post: Post = {
        id: newPostId(),
        authorHandle: profile?.handle || 'neighbor',
        authorName: profile?.name || undefined,
        authorType: profile?.typology || 'citizen',
        title: value.title.trim(),
        body: value.body.trim(),
        category: value.category,
        state: value.state,
        county: value.county,
        city: value.city,
        tags: value.tags,
        mentions: value.mentions,
        createdAt: new Date().toISOString(),
        likes: 0,
        comments: 0,
        status: 'open',
        local: true,
      };
      addLocalPost(post);
      setPosted(post);
      form.reset();
      form.setFieldValue('state', value.state);
      form.setFieldValue('county', value.county);
      form.setFieldValue('city', value.city);
      form.setFieldValue('category', value.category);
    },
  });

  // Prefill locale from the saved profile once it loads (only untouched fields).
  useEffect(() => {
    if (!profile) return;
    if (!form.state.values.city && profile.city) form.setFieldValue('city', profile.city);
    if (profile.state) form.setFieldValue('state', profile.state);
    if (profile.county) form.setFieldValue('county', profile.county);
  }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps

  const draftPost = (v: Values): Post => ({
    id: 'preview',
    authorHandle: profile?.handle || 'neighbor',
    authorName: profile?.name || undefined,
    authorType: profile?.typology || 'citizen',
    title: v.title.trim() || 'Your headline lands here',
    body: v.body.trim() || 'What is broken, where exactly, and who can fix it? One place, one problem, one ask.',
    category: v.category,
    state: v.state,
    county: v.county,
    city: v.city,
    tags: v.tags,
    mentions: v.mentions,
    createdAt: new Date().toISOString(),
    likes: 0,
    comments: 0,
    status: 'open',
    local: true,
  });

  const err = (errors: unknown[]): string | undefined =>
    errors.length ? String(errors[0]) : undefined;

  return (
    <SpotlightCard className="p-4 sm:p-5">
      <p className={eyebrow}>
        <Megaphone size={12} className="mr-1 inline" aria-hidden /> Raise an action
      </p>
      <h2 className={cn(h2, 'mt-1')}>
        Name it. Place it. <GradientText>Route it.</GradientText>
      </h2>
      <p className={cn(small, muted, 'mt-1')}>
        A broken stop sign is civic data. Say where it is, what is wrong, and who
        owns the fix — then it joins your local feed below.
      </p>
      {!profile && (
        <p className={cn(small, 'mt-2 rounded-xl border border-polis-border bg-polis-surface px-3 py-2')}>
          Posting as <strong>@neighbor</strong> for now.{' '}
          <a href="/welcome" className="font-bold text-polis-rose underline-offset-4 hover:underline">
            Set up your node
          </a>{' '}
          to post under your own handle, place, and typology.
        </p>
      )}

      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <form.Field
          name="category"
          validators={{ onChange: ({ value }) => (!value ? 'Pick a category' : undefined) }}
        >
          {(f) => (
            <fieldset>
              <legend className={cn(small, muted, 'mb-1.5 font-semibold')}>Category</legend>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Post category">
                {POST_CATEGORIES.map((c) => {
                  const Icon = CATEGORY_ICONS[c.id];
                  const active = f.state.value === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      title={c.hint}
                      onClick={() => f.handleChange(c.id)}
                      className={cn(
                        'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold transition motion-reduce:transition-none',
                        active
                          ? 'border-polis-gold/70 bg-[color:var(--polis-surface-2)] text-polis-gold'
                          : 'border-polis-border bg-polis-surface text-polis-muted hover:border-polis-rose/50 hover:text-[color:var(--polis-text)]',
                      )}
                    >
                      {Icon && <Icon size={13} strokeWidth={1.75} aria-hidden />}
                      {c.label}
                    </button>
                  );
                })}
              </div>
              <p className={cn(small, faint, 'mt-1.5')}>
                {POST_CATEGORIES.find((c) => c.id === f.state.value)?.hint}
              </p>
            </fieldset>
          )}
        </form.Field>

        <form.Field
          name="title"
          validators={{
            onChange: ({ value }) =>
              value.trim().length < 8
                ? 'Give it a real headline — at least 8 characters.'
                : value.trim().length > 120
                  ? 'Keep the headline under 120 characters.'
                  : undefined,
          }}
        >
          {(f) => (
            <FieldShell label="Headline" htmlFor="composer-title" error={f.state.meta.isTouched ? err(f.state.meta.errors) : undefined}>
              <Input
                id="composer-title"
                value={f.state.value}
                maxLength={140}
                placeholder="Stop sign down at Duluth Hwy & Main St — third week"
                onBlur={f.handleBlur}
                onChange={(e) => f.handleChange(e.target.value)}
                aria-invalid={f.state.meta.isTouched && !!f.state.meta.errors.length}
              />
            </FieldShell>
          )}
        </form.Field>

        <form.Field
          name="body"
          validators={{
            onChange: ({ value }) =>
              value.trim().length < 20
                ? 'At least 20 characters — where, what, and who can fix it.'
                : value.trim().length > 2000
                  ? 'Keep it under 2,000 characters; link the long version as a source later.'
                  : undefined,
          }}
        >
          {(f) => (
            <FieldShell
              label="What happened / what you need"
              htmlFor="composer-body"
              error={f.state.meta.isTouched ? err(f.state.meta.errors) : undefined}
              hint={`${f.state.value.trim().length}/2000 · exact corner, date seen, and the ask beat outrage every time`}
            >
              <Textarea
                id="composer-body"
                rows={4}
                value={f.state.value}
                placeholder="The sign at the northeast corner is flat in the grass. Cars are rolling the intersection at school-bus hour. County roads — ticket it, please, and post the work order number here."
                onBlur={f.handleBlur}
                onChange={(e) => f.handleChange(e.target.value)}
                aria-invalid={f.state.meta.isTouched && !!f.state.meta.errors.length}
              />
            </FieldShell>
          )}
        </form.Field>

        <form.Subscribe selector={(s) => [s.values.state, s.values.county] as const}>
          {([state, county]) => (
            <div className="grid gap-3 sm:grid-cols-3">
              <form.Field
                name="state"
                validators={{ onChange: ({ value }) => (!value ? 'State required' : undefined) }}
              >
                {(f) => (
                  <LocaleSelect
                    id="composer-state"
                    label="State"
                    placeholder="Pick a state"
                    value={f.state.value}
                    options={locales.states}
                    onChange={(v) => {
                      f.handleChange(v);
                      form.setFieldValue('county', '');
                      form.setFieldValue('city', '');
                    }}
                    onBlur={f.handleBlur}
                    error={f.state.meta.isTouched ? err(f.state.meta.errors) : undefined}
                  />
                )}
              </form.Field>
              <form.Field
                name="county"
                validators={{ onChange: ({ value }) => (!value ? 'County required — that is who fixes most things' : undefined) }}
              >
                {(f) => (
                  <LocaleSelect
                    id="composer-county"
                    label="County"
                    placeholder="Pick a county"
                    value={f.state.value}
                    options={filterLocales(locales.counties, { state })}
                    onChange={(v) => {
                      f.handleChange(v);
                      form.setFieldValue('city', '');
                    }}
                    onBlur={f.handleBlur}
                    error={f.state.meta.isTouched ? err(f.state.meta.errors) : undefined}
                  />
                )}
              </form.Field>
              <form.Field name="city">
                {(f) => (
                  <LocaleSelect
                    id="composer-city"
                    label="City / place"
                    placeholder="Pick a city"
                    value={f.state.value}
                    options={filterLocales(locales.cities, { state, county })}
                    onChange={f.handleChange}
                    onBlur={f.handleBlur}
                  />
                )}
              </form.Field>
            </div>
          )}
        </form.Subscribe>

        <div className="grid gap-3 sm:grid-cols-2">
          <form.Field name="tags">
            {(f) => (
              <ChipInput
                id="composer-tags"
                label="Tags"
                prefix="#"
                placeholder="budget, transit, safety…"
                values={f.state.value}
                onChange={f.handleChange}
                suggestions={locales.tags}
              />
            )}
          </form.Field>
          <form.Field name="mentions">
            {(f) => (
              <ChipInput
                id="composer-mentions"
                label="Mention"
                prefix="@"
                placeholder="who should see this?"
                values={f.state.value}
                onChange={f.handleChange}
                suggestions={mentionSuggestions}
                hint="Handles only — mentions notify once accounts launch"
              />
            )}
          </form.Field>
        </div>

        <div>
          <p className={cn(eyebrow, 'flex items-center gap-1.5')}>
            <Eye size={12} aria-hidden /> Live preview
          </p>
          <div className="mt-2">
            <form.Subscribe selector={(s) => s.values}>
              {(values) => <PostCard post={draftPost(values as Values)} preview />}
            </form.Subscribe>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="gold">pre-auth · this device</Badge>
          <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
            {([canSubmit, isSubmitting]) => (
              <Button variant="primary" type="submit" disabled={!canSubmit || isSubmitting}>
                <PenLine size={15} strokeWidth={1.75} aria-hidden />
                {isSubmitting ? 'Raising…' : 'Raise it'}
              </Button>
            )}
          </form.Subscribe>
        </div>
        <p className={cn(small, faint)}>{PRE_AUTH_NOTE}</p>

        {posted && (
          <div role="status" className="rounded-2xl border border-polis-teal/50 bg-polis-surface p-3.5">
            <p className={cn(h3, 'flex items-center gap-1.5 text-polis-teal')}>
              <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden /> Raised: {posted.title}
            </p>
            <p className={cn(small, muted, 'mt-1')}>
              It is live in your local feed below (Watching + For {posted.county || 'your county'}).
              When accounts launch, this device copy is what gets published — keep the receipts.
            </p>
            <p className={cn(small, faint, 'mt-1')}>
              <span className={mono}>{posted.id}</span> · @{posted.authorHandle}
            </p>
          </div>
        )}
      </form>
    </SpotlightCard>
  );
}
