import { ThinkingOrb } from 'thinking-orbs';

type OrbState = 'working' | 'searching' | 'solving' | 'listening' | 'connecting' | 'weaving' | 'composing' | 'breathing' | 'shaping';

/** Inline loading line: a small thinking orb (libraries.dev) beside a label. */
export function Loader({ label = 'Loading…', state = 'working', className = '' }: { label?: string; state?: OrbState; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2.5 ${className}`} role="status">
      <ThinkingOrb state={state} size={20} theme="dark" aria-hidden="true" />
      <span className="loader-text">{label}</span>
    </p>
  );
}

/** Full-area loader for routes that are still resolving the session. */
export function PageLoader({ label = 'Loading Axis…' }: { label?: string }) {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status">
      <div className="grid justify-items-center gap-4">
        <ThinkingOrb state="searching" size={64} theme="dark" aria-hidden="true" />
        <span className="loader-text text-sm text-muted">{label}</span>
      </div>
    </div>
  );
}
