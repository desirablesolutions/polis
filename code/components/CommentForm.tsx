import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, PenLine } from 'lucide-react';
import { Badge, Button, CopyButton, GradientText, Input, Progress, SpotlightCard, Textarea } from '../ui';
import { cn } from '../services/utils';
import { appendAudit } from '../services/effect-data';
import { eyebrow, faint, h2, mono, muted, small } from './tokens';

/** TanStack Form island: validated local comment drafting (no backend, labeled). */
export default function CommentForm() {
  const reduce = useReducedMotion();
  const [done, setDone] = useState('');
  const form = useForm({
    defaultValues: { name: 'Arepo', district: 'District 1', comment: '' },
    onSubmit: async ({ value }) => {
      await navigator.clipboard.writeText(value.comment);
      await appendAudit({
        at: new Date().toISOString(), kind: 'draft',
        label: 'Validated comment draft copied (' + value.district + ')',
      });
      setDone('Copied + logged locally. Paste into the official county form to file.');
    },
  });
  const textOf = (v: unknown) => (typeof v === 'string' ? v : ((v as any)?.target?.value ?? ''));

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
      <SpotlightCard className="p-4 sm:p-5">
        <p className={eyebrow}><PenLine size={12} className="mr-1 inline" aria-hidden />Validated drafting</p>
        <h2 className={cn(h2, 'mt-1')}>Draft it <GradientText>properly.</GradientText></h2>
        <p className={cn(small, muted, 'mt-1')}>
          One number, one dated ask, one audit promise. Validated before it copies — nothing is posted or sent.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }} className="mt-4 flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <form.Field name="name"
              validators={{ onChange: ({ value }) => (value.trim().length < 2 ? 'Name required' : undefined) }}>
              {(f) => (
                <label className={cn(small, muted, 'block')}>
                  Name
                  <Input type="text" value={f.state.value} onBlur={f.handleBlur}
                    onChange={(e: any) => f.handleChange(textOf(e))} className="mt-1" />
                  {f.state.meta.errors.length > 0 && (
                    <span role="alert" className="mt-1 block text-polis-rose">{String(f.state.meta.errors[0])}</span>
                  )}
                </label>
              )}
            </form.Field>
            <form.Field name="district">
              {(f) => (
                <label className={cn(small, muted, 'block')}>
                  District
                  <Input type="text" value={f.state.value}
                    onChange={(e: any) => f.handleChange(textOf(e))} className="mt-1" />
                </label>
              )}
            </form.Field>
          </div>
          <form.Field name="comment"
            validators={{
              onChange: ({ value }) =>
                value.trim().length < 40 ? 'Give them at least 40 characters — one number, one ask.' : undefined,
            }}>
            {(f) => (
              <label className={cn(small, muted, 'block')}>
                Comment
                <Textarea aria-label="Comment" rows={5} value={f.state.value} onBlur={f.handleBlur}
                  placeholder="Chair Hendrickson and Commissioners — …"
                  onChange={(e: any) => f.handleChange(textOf(e))} className="mt-1" />
                <span className="mt-2 flex items-center gap-2.5">
                  <span className="flex-1">
                    <Progress value={Math.min(100, (f.state.value.trim().length / 240) * 100)}
                      label="Comment length toward a two-minute script" />
                  </span>
                  <span className={cn(mono, 'text-[10.5px]', faint)}>
                    {f.state.value.length} chars · ~{Math.round(f.state.value.split(/\s+/).filter(Boolean).length / 2.4)}s
                  </span>
                </span>
                {f.state.meta.errors.length > 0 && f.state.value.length > 0 && (
                  <span role="alert" className="mt-1 block text-polis-rose">{String(f.state.meta.errors[0])}</span>
                )}
              </label>
            )}
          </form.Field>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone="gold">local only</Badge>
            <span className="flex items-center gap-2">
              <form.Subscribe selector={(s) => s.values.comment}>
                {(comment) => (
                  <CopyButton text={comment} value={comment} label="Copy draft" aria-label="Copy draft">
                    Copy draft
                  </CopyButton>
                )}
              </form.Subscribe>
              <Button variant="primary" type="submit">Validate + copy</Button>
            </span>
          </div>
          {done && (
            <p role="status" className={cn(small, 'flex items-center gap-1.5 text-polis-teal')}>
              <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden /> {done}
            </p>
          )}
        </form>
      </SpotlightCard>
    </motion.div>
  );
}
