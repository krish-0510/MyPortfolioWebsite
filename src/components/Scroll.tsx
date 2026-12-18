import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useInView } from 'react-intersection-observer';
import { marks } from '../data/content';

/** Deterministic 0..1, so spatter and cuts land the same way every load. */
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/* ────────────────────────────────────────────────────────────────
   Reveal — the cut passes, and what was behind it is there.
   ──────────────────────────────────────────────────────────────── */
export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '-8% 0px -12% 0px' });
  return (
    <div
      ref={ref}
      className={`ink ${inView ? 'ink--set' : ''} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────
   Spatter — blood thrown off a blade. Deterministic, so it reads as
   a drawn mark and not as noise that changes on every load.
   ──────────────────────────────────────────────────────────────── */
export function Spatter({
  seed = 1,
  className = '',
  drops = 26,
}: {
  seed?: number;
  className?: string;
  drops?: number;
}) {
  return (
    <svg viewBox="0 0 200 120" className={className} aria-hidden="true">
      {Array.from({ length: drops }, (_, i) => {
        const a = hash(seed * 61 + i) * 1.1 - 0.25;
        const d = 12 + hash(seed * 17 + i * 3) * 170;
        const r = 0.7 + Math.pow(hash(seed * 7 + i * 11), 3) * 6;
        const cx = 14 + Math.cos(a) * d;
        const cy = 74 - Math.sin(a) * d * 0.46;
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={r * (1 + d / 150)}
            ry={r * 0.72}
            fill={i % 5 === 0 ? '#c93229' : '#a8201f'}
            opacity={0.3 + hash(seed * 29 + i) * 0.55}
            transform={`rotate(${-a * 36} ${cx} ${cy})`}
          />
        );
      })}
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────────
   SlashBand — the divider between scenes is a cut: one steel edge,
   the blood that follows it, and what the blade threw off.
   ──────────────────────────────────────────────────────────────── */
export function SlashBand({ flip = false, seed = 2 }: { flip?: boolean; seed?: number }) {
  const y1 = 146;
  const y2 = 16;
  return (
    <div className="relative h-28 w-full overflow-hidden sm:h-44" aria-hidden="true">
      <svg
        viewBox="0 0 1200 160"
        preserveAspectRatio="none"
        className={`h-full w-full ${flip ? 'scale-x-[-1]' : ''}`}
      >
        <defs>
          <linearGradient id={`edge${seed}`} x1="0" x2="1">
            <stop offset="0" stopColor="#aed5ea" stopOpacity="0" />
            <stop offset="0.3" stopColor="#dff0fa" stopOpacity="0.95" />
            <stop offset="0.72" stopColor="#7fb3d1" stopOpacity="0.8" />
            <stop offset="1" stopColor="#44718f" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`gore${seed}`} x1="0" x2="1">
            <stop offset="0" stopColor="#6f1514" stopOpacity="0" />
            <stop offset="0.38" stopColor="#c93229" stopOpacity="0.9" />
            <stop offset="0.8" stopColor="#a8201f" stopOpacity="0.5" />
            <stop offset="1" stopColor="#6f1514" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* The blade's wake, wide and soft. */}
        <path
          d={`M-30,${y1} L1230,${y2}`}
          stroke={`url(#edge${seed})`}
          strokeWidth="9"
          opacity="0.14"
          fill="none"
        />
        {/* Blood pulled along the cut, heaviest where it bit deepest. */}
        <path
          d={`M-30,${y1 + 7} L1230,${y2 + 7}`}
          stroke={`url(#gore${seed})`}
          strokeWidth="3.2"
          fill="none"
        />
        {/* The edge itself. */}
        <path d={`M-30,${y1} L1230,${y2}`} stroke={`url(#edge${seed})`} strokeWidth="1.3" fill="none" />

        {/* Running off the cut, before it dries. */}
        {Array.from({ length: 11 }, (_, i) => {
          const x = 40 + hash(seed * 211 + i) * 1120;
          const onLine = y1 + ((y2 - y1) * (x + 30)) / 1260 + 7;
          const len = 10 + Math.pow(hash(seed * 37 + i * 3), 2) * 86;
          const wdt = 1 + hash(seed * 73 + i) * 2.4;
          return (
            <g key={`d${i}`} opacity={0.35 + hash(seed * 101 + i) * 0.45}>
              <rect x={x} y={onLine} width={wdt * 0.6} height={len} fill="#8f1c1b" />
              <ellipse
                cx={x + wdt * 0.3}
                cy={onLine + len}
                rx={wdt * 1.05}
                ry={wdt * 2.4}
                fill="#a8201f"
              />
            </g>
          );
        })}

        {/* Thrown clear of the cut. */}
        {Array.from({ length: 34 }, (_, i) => {
          const x = hash(seed * 13 + i) * 1260 - 30;
          const onLine = y1 + ((y2 - y1) * (x + 30)) / 1260;
          const off = (hash(seed * 53 + i * 5) - 0.42) * 58;
          const r = 0.6 + Math.pow(hash(seed * 91 + i * 7), 2.6) * 4.4;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={onLine + off}
              rx={r * 1.5}
              ry={r * 0.7}
              fill={i % 6 === 0 ? '#c93229' : '#8f1c1b'}
              opacity={0.25 + hash(seed * 7 + i) * 0.5}
              transform={`rotate(-4 ${x} ${onLine + off})`}
            />
          );
        })}
      </svg>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────
   SceneHead — the kanji carried at blade size, lit along its top
   edge, with the volume seal and a short cut beneath the title.
   ──────────────────────────────────────────────────────────────── */
const VOLUMES = ['序', '一', '二', '三', '四', '五', '六', '跋'];

export function SceneHead({
  index,
  kanji,
  title,
  lead,
}: {
  index: number;
  kanji: string;
  title: string;
  lead?: string;
}) {
  return (
    <>
      {/* The scene's character, carried at wall size behind the type. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-4 select-none font-mincho text-[clamp(14rem,34vw,30rem)] font-extrabold leading-[0.72] text-kinu opacity-[0.028] lg:right-20"
      >
        {kanji}
      </span>

      <Reveal className="relative mb-16">
      <div className="flex items-end gap-5 sm:gap-9">
        <span
          aria-hidden="true"
          className="bg-gradient-to-b from-hagane-pale via-hagane-deep to-transparent bg-clip-text font-mincho text-[clamp(3.5rem,11vw,8rem)] font-extrabold leading-[0.78] text-transparent"
        >
          {kanji}
        </span>

        <div className="min-w-0 pb-2">
          <div className="mb-3 flex items-center gap-3">
            <span className="hanko h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true">
              <span className="tate text-[0.62rem] leading-[1.1] tracking-[0.05em] sm:text-[0.7rem]">
                巻{VOLUMES[index] ?? kanji}
              </span>
            </span>
            <span className="h-px w-10 bg-chi/70 sm:w-20" aria-hidden="true" />
          </div>
          <h2 className="keylight font-mincho text-3xl font-bold leading-none text-kinu sm:text-5xl">
            {title}
          </h2>
        </div>
      </div>

      {lead && <p className="mt-7 max-w-measure text-[0.98rem] leading-[1.9] text-kinu-dim">{lead}</p>}
      </Reveal>
    </>
  );
}

/* ────────────────────────────────────────────────────────────────
   Rail — the page's edge. Vertical on wide screens with the chapter
   kanji; a row along the bottom on phones.
   ──────────────────────────────────────────────────────────────── */
export function Rail() {
  const [active, setActive] = useState('jo');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = marks
      .map((m) => document.getElementById(m.id))
      .filter((el): el is HTMLElement => el !== null);

    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.34;
      let best = sections[0];
      let bestGap = Infinity;
      for (const el of sections) {
        const gap = Math.abs(el.getBoundingClientRect().top - line);
        if (gap < bestGap) {
          bestGap = gap;
          best = el;
        }
      }
      if (best) setActive(best.id);

      const span = document.body.scrollHeight - window.innerHeight;
      setProgress(span > 0 ? Math.min(1, window.scrollY / span) : 0);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <nav
      aria-label="Scenes"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center border-t border-chi/25 bg-sumi-deep/90 px-2 py-2 backdrop-blur-md
                 lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:w-16 lg:flex-col lg:items-center lg:justify-center lg:gap-1
                 lg:border-l lg:border-hagane/12 lg:border-t-0 lg:bg-transparent lg:py-0 lg:backdrop-blur-none"
    >
      {/* How far the cut has travelled down the page. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 hidden w-px origin-top bg-gradient-to-b from-hagane-pale to-chi lg:block lg:h-full"
        style={{ transform: `scaleY(${progress})` }}
      />

      {marks.map((m) => {
        const on = active === m.id;
        return (
          <a
            key={m.id}
            href={`#${m.id}`}
            aria-current={on ? 'true' : undefined}
            title={m.label}
            className={`group relative flex h-9 w-9 items-center justify-center transition-colors duration-300 lg:h-10 lg:w-10
                        ${on ? 'text-hagane-pale' : 'text-kinu-mute hover:text-kinu'}`}
          >
            <span className="font-mincho text-lg leading-none lg:text-xl">{m.kanji}</span>
            <span className="sr-only">{m.label}</span>
            <span
              aria-hidden="true"
              className={`absolute bg-chi-bright transition-all duration-300 ${on ? 'opacity-100' : 'opacity-0'}
                          -bottom-0.5 h-[3px] w-5 lg:bottom-auto lg:-left-[9px] lg:h-5 lg:w-[3px]`}
            />
            <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap bg-sumi-deep/90 px-2 py-1 font-kaku text-[0.68rem] tracking-wide text-kinu-dim opacity-0 transition-opacity duration-200 group-hover:opacity-100 lg:block">
              {m.label}
            </span>
          </a>
        );
      })}
    </nav>
  );
}

/* ────────────────────────────────────────────────────────────────
   Unroll — the one orchestrated moment: the dark is drawn back
   across the page, once, as a cut opening it.
   ──────────────────────────────────────────────────────────────── */
export function Unroll() {
  const [done, setDone] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDone(true);
      return;
    }
    const t = window.setTimeout(() => setDone(true), 1400);
    return () => window.clearTimeout(t);
  }, []);

  if (done) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0 bg-sumi-deep"
        style={{ animation: 'cut 1.4s cubic-bezier(0.76,0,0.24,1) forwards' }}
      />
      <div
        className="absolute inset-y-0 w-[3px] bg-gradient-to-b from-transparent via-hagane-pale to-transparent"
        style={{ animation: 'edge 1.4s cubic-bezier(0.76,0,0.24,1) forwards' }}
      />
      <style>{`
        @keyframes cut {
          0%   { clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%); }
          100% { clip-path: polygon(106% 0%, 100% 0%, 100% 100%, 120% 100%); }
        }
        @keyframes edge {
          0%   { left: -2%; opacity: 0; }
          12%  { opacity: 1; }
          88%  { opacity: 1; }
          100% { left: 108%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}
