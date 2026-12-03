import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/** One stop on the dial: a collection name, its tint and the art shown while it is tuned in. */
export interface DialStop {
  id: string;
  name: string;
  posters: string[];
}

/** Tints cycled across collections; each one re-colours the hero while tuned in. */
export const DIAL_TONES = ['#8fb3ff', '#ffd76a', '#ff8a5c', '#e6c9a8', '#8fe0a8', '#d8a6ff', '#ff6b7a', '#7fe0e0', '#9fb0ff', '#ffb36b'];

const LABEL_STEP = 17; // degrees between neighbouring names on the rim
const TICKS = 120;

interface Props {
  stops: DialStop[];
  index: number;
  onChange: (index: number) => void;
}

/**
 * A tuning dial of collections. Drag it, scroll over it, use the arrow keys or
 * click a name. The parent owns which stop is tuned in, so the hero copy and
 * the poster stack can follow it. Advances on its own until someone touches it.
 */
export function CollectionDial({ stops, index, onChange }: Props) {
  const n = stops.length;
  const step = 360 / Math.max(n, 1);
  const [angle, setAngle] = useState(index * step);
  const [dragging, setDragging] = useState(false);
  const [notch, setNotch] = useState(180);
  const ref = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const drag = useRef<{ cx: number; cy: number; a0: number; ang0: number } | null>(null);
  const wheel = useRef({ acc: 0, lock: 0 });

  // The needle sits on the left of the dial on wide screens, on top on phones.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 899px)');
    const update = () => setNotch(mq.matches ? 270 : 180);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const go = useCallback((next: number, shortest = false) => {
    if (!n) return;
    const target = ((next % n) + n) % n;
    let d = next - index;
    if (shortest) {
      d = target - index;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
    }
    setAngle((a) => a + d * step);
    onChange(target);
  }, [index, n, onChange, step]);

  // Slow automatic advance until the visitor interacts.
  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { if (!touched.current) go(index + 1); }, 5200);
    return () => clearInterval(t);
  }, [go, index, n]);

  const stop = () => { touched.current = true; };

  function onWheel(e: React.WheelEvent) {
    stop();
    const w = wheel.current;
    w.acc += e.deltaY;
    const now = Date.now();
    if (now < w.lock) return;
    if (Math.abs(w.acc) > 40) { go(index + Math.sign(w.acc)); w.acc = 0; w.lock = now + 260; }
  }

  // Wheel needs a non-passive listener to stop the page scrolling under the dial.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const block = (e: WheelEvent) => e.preventDefault();
    el.addEventListener('wheel', block, { passive: false });
    return () => el.removeEventListener('wheel', block);
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    const b = ref.current!.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    drag.current = { cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI, ang0: angle };
    ref.current!.setPointerCapture(e.pointerId);
    stop();
  }
  function onPointerMove(e: React.PointerEvent) {
    const d0 = drag.current;
    if (!d0) return;
    let d = Math.atan2(e.clientY - d0.cy, e.clientX - d0.cx) * 180 / Math.PI - d0.a0;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    if (Math.abs(d) > 1.5) setDragging(true);
    setAngle(d0.ang0 - d);
  }
  function onPointerUp() {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    const k = Math.round(angle / step);
    setAngle(k * step);
    onChange(((k % n) + n) % n);
  }

  const pos = angle / step;
  const ticks = useMemo(() => Array.from({ length: TICKS }, (_, t) => t), []);

  if (!n) return null;
  return (
    <div className="dial-zone">
      <div
        ref={ref}
        className={`dial ${dragging ? 'is-dragging' : ''}`}
        tabIndex={0}
        role="slider"
        aria-label="Collection dial"
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={index + 1}
        aria-valuetext={stops[index]?.name}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); stop(); go(index + 1); }
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(index - 1); }
        }}
      >
        <div className="dial-face" />
        <div className="dial-ring" style={{ transform: `rotate(${notch - angle}deg)` }}>
          {ticks.map((t) => (
            <i key={t} className={`dial-tick ${t % 5 ? '' : 'is-major'}`} style={{ transform: `rotate(${t * 3}deg) translateX(calc(var(--R) - ${t % 5 ? 22 : 34}px))` }} />
          ))}
        </div>
        <div className="dial-labels">
          {stops.map((s, k) => {
            let d = k - pos;
            d = ((d % n) + n + n / 2) % n - n / 2; // shortest signed distance around the loop
            const a = notch + d * LABEL_STEP;
            return (
              <div
                key={s.id}
                className={`dial-label ${k === index ? 'is-on' : ''}`}
                style={{
                  opacity: Math.abs(d) > 2.6 ? 0 : Math.max(0.25, 1 - Math.abs(d) * 0.17),
                  transform: `rotate(${a}deg) translateX(calc(var(--R) + 6px)) rotate(180deg) translateX(-100%)`,
                }}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => { stop(); go(k, true); }}
                >
                  {s.name}
                </button>
              </div>
            );
          })}
        </div>
        <div className="dial-center-label" aria-hidden="true">{stops[index]?.name}</div>
      </div>
      <div className="dial-needle" aria-hidden="true" />
    </div>
  );
}
