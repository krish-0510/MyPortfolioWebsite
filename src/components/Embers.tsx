import { useEffect, useRef } from 'react';

/**
 * Forge light. Embers rise behind the whole page the way sparks come off
 * a blade on the anvil — a warm counterweight to the cold ground, and the
 * only heat in the palette. One fixed canvas, no DOM per particle.
 */

type Ember = {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  life: number;
  span: number;
};

const HOT = [
  [233, 148, 58],
  [214, 96, 38],
  [168, 48, 24],
] as const;

export default function Embers() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let embers: Ember[] = [];
    let lanterns: { x: number; y: number; r: number; phase: number }[] = [];

    const spawn = (seeded: boolean): Ember => {
      const span = 5 + Math.random() * 9;
      return {
        x: Math.random() * w,
        y: seeded ? Math.random() * h : h + 12,
        r: 0.6 + Math.random() * 1.7,
        vy: 16 + Math.random() * 34,
        drift: (Math.random() - 0.5) * 26,
        phase: Math.random() * Math.PI * 2,
        life: seeded ? Math.random() * span : 0,
        span,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      embers = Array.from({ length: Math.round(Math.min(64, (w * h) / 26000)) }, () => spawn(true));
      lanterns = Array.from({ length: 5 }, (_, i) => ({
        x: (0.12 + i * 0.19) * w,
        y: (0.2 + ((i * 0.37) % 0.7)) * h,
        r: (0.09 + (i % 3) * 0.035) * Math.min(w, h),
        phase: i * 1.7,
      }));
    };

    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);

      // Lantern light: slow, warm, far off, the Edo night behind everything.
      for (const l of lanterns) {
        const x = l.x + Math.sin(now / 9000 + l.phase) * 40;
        const y = l.y + Math.cos(now / 11000 + l.phase) * 26;
        const g = ctx.createRadialGradient(x, y, 0, x, y, l.r);
        const pulse = 0.038 + 0.016 * Math.sin(now / 1700 + l.phase);
        g.addColorStop(0, `rgba(226,128,56,${pulse})`);
        g.addColorStop(0.5, `rgba(168,48,24,${pulse * 0.5})`);
        g.addColorStop(1, 'rgba(111,21,20,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - l.r, y - l.r, l.r * 2, l.r * 2);
      }

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.life += dt;
        if (e.life > e.span || e.y < -12) {
          embers[i] = spawn(false);
          continue;
        }
        e.y -= e.vy * dt;
        e.phase += dt * 1.4;

        // Brightest in the middle of its life, then it cools and goes out.
        const t = e.life / e.span;
        const heat = Math.sin(t * Math.PI);
        const [r, g, b] = HOT[Math.min(HOT.length - 1, Math.floor((1 - heat) * HOT.length))];
        const a = heat * 0.55 * (0.6 + 0.4 * Math.sin(e.phase * 3));

        ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
        ctx.beginPath();
        ctx.arc(e.x + Math.sin(e.phase) * e.drift, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(frame);
    };

    resize();
    last = performance.now();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
