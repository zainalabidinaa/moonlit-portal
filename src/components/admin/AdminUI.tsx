import type { ReactNode } from 'react';

/** Shared class strings so every admin page reads the same. */
export const adminKicker = 'kicker';
export const adminTitle = 'mt-3 font-display text-[38px] font-semibold leading-[1.05] tracking-[-.035em] text-text';
export const adminLede = 'mt-2 max-w-[46em] text-[15px] text-muted';
export const adminSelect =
  'h-8 rounded-lg border border-white/[.08] bg-white/[.03] px-2.5 text-xs text-text shadow-[inset_0_1px_0_rgba(255,255,255,.03)] outline-none transition-colors hover:border-white/[.14] focus:border-accent/70 disabled:opacity-50';
export const adminTh = 'px-4 py-3 text-left font-mono text-[10.5px] font-medium uppercase tracking-[.14em] text-faint';

/** A labelled number, for the summary row at the top of a dashboard. */
export function StatTile({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: 'accent' | 'ok' | 'warn' }) {
  const noteColor = tone === 'ok' ? 'text-cyan' : tone === 'warn' ? 'text-accent' : 'text-faint';
  return (
    <div className="surface-raised relative overflow-hidden rounded-2xl px-[18px] py-4">
      <small className="block text-xs font-medium text-muted">{label}</small>
      <b className="mt-1.5 block font-display text-[32px] font-semibold leading-none tabular-nums tracking-[-.04em]">{value}</b>
      {note && <em className={`text-xs not-italic ${noteColor}`}>{note}</em>}
    </div>
  );
}

/** Pill-shaped toggle used for filter rows. */
export function FilterChip({ on, onClick, children, count }: { on: boolean; onClick: () => void; children: ReactNode; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-[color,background,border-color,transform] duration-200 active:scale-95 ${
        on ? 'border-transparent bg-white/[.09] text-text shadow-lift' : 'border-white/[.07] text-muted hover:border-white/[.14] hover:text-text'
      }`}
    >
      {children}
      {count !== undefined && <span className="font-mono text-[10.5px] opacity-70">{count}</span>}
    </button>
  );
}

const PLAN_TONE: Record<string, string> = {
  admin: '#8fb3ff',
  studio: '#c4b5ff',
  spotlight: '#7ee8d4',
  friends_family: '#ffd76a',
  free: '#959ba7',
  restricted: '#ff7a85',
};

/** Plan name as a small tinted pill, so plans can be told apart at a glance in long lists. */
export function PlanPill({ role, children }: { role: string; children: ReactNode }) {
  const c = PLAN_TONE[role] ?? '#959ba7';
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[12.5px] font-medium"
      style={{ color: c, background: `color-mix(in srgb, ${c} 10%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${c} 28%, transparent)` }}
    >
      <i className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
      {children}
    </span>
  );
}
