import type { ReactNode } from 'react';

interface SectionHeadProps {
  title: ReactNode;
  lede?: ReactNode;
  center?: boolean;
  className?: string;
}

/** Headline + lede, the one heading pattern used on every marketing section. */
export function SectionHead({ title, lede, center, className = '' }: SectionHeadProps) {
  return (
    <div className={`grid max-w-[680px] gap-4 ${center ? 'mx-auto justify-items-center text-center' : ''} ${className}`}>
      <h2 className="text-[clamp(32px,4.4vw,54px)] font-semibold leading-[1.05]">{title}</h2>
      {lede && <p className="max-w-[36em] text-[17px] leading-relaxed text-muted">{lede}</p>}
    </div>
  );
}
