import { Link } from 'react-router-dom';
import { PLANS } from '../../lib/plans';
import type { UserRole } from '../../types';
import { CheckIcon } from './PlatformIcons';
import { Reveal } from './Reveal';
import { Glow } from '../ui/Glow';

interface PlansGridProps {
  /** The signed-in visitor's role, to mark their current plan. */
  currentRole?: UserRole | null;
}

/** The three plan cards. Facts come from lib/plans so every page agrees. */
export function PlansGrid({ currentRole }: PlansGridProps) {
  return (
    <div className="grid gap-3.5 md:grid-cols-3 md:items-stretch">
      {PLANS.map((p, i) => {
        const current = currentRole === p.id;
        return (
          <Reveal key={p.id} delay={i * 80}>
            <Glow size="md" colorVariant="ocean" strength={1} active={!!p.featured} className="h-full">
            <div
              className={`relative flex h-full flex-col gap-5 rounded-3xl border p-7 ${
                p.featured
                  ? 'border-white/[.12] bg-[linear-gradient(180deg,rgba(143,179,255,.10),transparent_40%)] bg-surface shadow-glow-lg'
                  : 'border-border bg-surface'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-[15px] font-semibold">{p.name}</div>
                {(p.featured || current) && (
                  <span className="rounded-full bg-accent/[.14] px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[.12em] text-accent shadow-[inset_0_0_0_.5px_rgba(143,179,255,.45)]">
                    {current ? 'Your plan' : 'Most popular'}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1.5 leading-none tracking-[-0.04em] tabular-nums">
                {p.price ? (
                  <>
                    <span className="text-[46px] font-bold">{p.price}</span>
                    <small className="text-sm font-medium tracking-normal text-muted">per month</small>
                  </>
                ) : (
                  <span className="text-[28px] font-bold">By invitation</span>
                )}
              </div>
              <p className="-mt-2 text-[14.5px] text-muted">{p.who}</p>
              <ul className="flex flex-1 flex-col gap-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14.5px]">
                    <CheckIcon className="mt-0.5 h-[18px] w-[18px] flex-none text-accent" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {current ? (
                <Link to="/billing" className="btn btn-glass btn-block">
                  Manage billing
                </Link>
              ) : (
                <Link
                  to={p.to}
                  className={`btn btn-block ${p.featured ? 'btn-primary' : 'btn-glass'}`}
                >
                  {p.cta}
                </Link>
              )}
            </div>
            </Glow>
          </Reveal>
        );
      })}
    </div>
  );
}
