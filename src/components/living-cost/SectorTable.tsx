import { Sparkles, Wallet } from 'lucide-react';
import {
  fmt$, fmtPct, sectorRows, statusInfo, type HouseholdKey, type LocaleCost,
} from './shared';

/**
 * SectorTable — mean monthly / annual cost per sector for one locale+household,
 * with share bars. Flourishing uplift shown as its own row, never hidden
 * inside the minimal basket.
 */
export default function SectorTable({
  locale, household,
}: {
  locale: LocaleCost;
  household: HouseholdKey;
}) {
  const rows = sectorRows(locale, household);
  const info = statusInfo(locale, household);
  const uplift = Math.max(info.flourishingMonthly - info.minimalMonthly, 0);
  const unc = locale.uncertaintyPct;
  return (
    <div className="min-w-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[300px] border-collapse text-[13px]">
          <caption className="sr-only">
            Mean monthly and annual living costs by sector in {locale.name}
            {unc ? `, uncertainty plus or minus ${unc} percent` : ''}
          </caption>
          <thead>
            <tr className="text-left text-[10.5px] font-bold uppercase tracking-[0.1em] text-polis-gold">
              <th scope="col" className="border-b border-polis-border px-2 py-2">Sector</th>
              <th scope="col" className="border-b border-polis-border px-2 py-2 text-right">Mean /mo</th>
              <th scope="col" className="hidden border-b border-polis-border px-2 py-2 text-right sm:table-cell">Annual</th>
              <th scope="col" className="border-b border-polis-border px-2 py-2 text-right">Share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.key)}>
                <th scope="row" className="border-b border-polis-border px-2 py-2 text-left font-semibold">
                  <span className="flex min-w-0 items-center gap-2">
                    <span aria-hidden className="grid h-6 w-6 flex-none place-items-center rounded-lg border border-polis-border" style={{ color: r.color }}>
                      <r.Icon size={13} />
                    </span>
                    <span className="min-w-0">
                      {r.label}
                      <span aria-hidden className="mt-1 block h-[5px] w-full max-w-[150px] overflow-hidden rounded-full bg-[color:var(--polis-surface-2)]">
                        <span className="block h-full rounded-full" style={{ width: `${Math.min(r.share * 100, 100)}%`, background: r.color }} />
                      </span>
                    </span>
                  </span>
                </th>
                <td className="border-b border-polis-border px-2 py-2 text-right font-mono tabular-nums">
                  {fmt$(r.monthly)}
                  {unc ? <span className="block text-[10.5px] text-polis-muted">±{fmt$(r.monthly * (unc / 100))}</span> : null}
                </td>
                <td className="hidden border-b border-polis-border px-2 py-2 text-right font-mono tabular-nums text-polis-muted sm:table-cell">{fmt$(r.annual)}</td>
                <td className="border-b border-polis-border px-2 py-2 text-right font-mono tabular-nums">{fmtPct(r.share * 100, 1)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-bold">
              <th scope="row" className="px-2 py-2 text-left">
                <span className="flex items-center gap-2"><Wallet size={14} aria-hidden className="text-polis-gold" /> Minimal basket</span>
              </th>
              <td className="px-2 py-2 text-right font-mono tabular-nums">{fmt$(info.minimalMonthly)}</td>
              <td className="hidden px-2 py-2 text-right font-mono tabular-nums sm:table-cell">{fmt$(info.minimalMonthly * 12)}</td>
              <td className="px-2 py-2 text-right font-mono tabular-nums">100%</td>
            </tr>
            <tr className="text-polis-muted">
              <th scope="row" className="px-2 py-1.5 text-left font-semibold">
                <span className="flex items-center gap-2"><Sparkles size={14} aria-hidden className="text-polis-teal" /> Flourishing uplift</span>
              </th>
              <td className="px-2 py-1.5 text-right font-mono tabular-nums">+{fmt$(uplift)}</td>
              <td className="hidden px-2 py-1.5 text-right font-mono tabular-nums sm:table-cell">+{fmt$(uplift * 12)}</td>
              <td className="px-2 py-1.5 text-right font-mono tabular-nums">{fmtPct(info.minimalMonthly ? (uplift / info.minimalMonthly) * 100 : 0)}</td>
            </tr>
            <tr className="font-bold text-polis-teal">
              <th scope="row" className="px-2 py-1.5 text-left">Flourishing total</th>
              <td className="px-2 py-1.5 text-right font-mono tabular-nums">{fmt$(info.flourishingMonthly)}</td>
              <td className="hidden px-2 py-1.5 text-right font-mono tabular-nums sm:table-cell">{fmt$(info.flourishingMonthly * 12)}</td>
              <td className="px-2 py-1.5" />
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-2 text-[12px] leading-[1.5] text-polis-muted">
        Mean monthly costs for the selected household{unc ? `, ±${unc}% uncertainty` : ''}.
        The minimal basket is survival with dignity — housing, food, care, transport —
        not comfort. Flourishing adds rest, culture, saving, and participation on top.
      </p>
    </div>
  );
}
export { SectorTable };
