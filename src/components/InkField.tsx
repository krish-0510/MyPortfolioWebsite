import { useEffect, useRef } from 'react';

/**
 * Ink and snow: a cold ground, a blood sun low behind three ranges of
 * mountain, and snow falling through the whole of it. Everything but the
 * snow and the drifting fog is painted once into an offscreen canvas.
 */

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  alpha: number;
};

/** Ranges as fractions of the canvas, farthest first: haze to near-black. */
const RANGES = [
  { base: 0.7, height: 0.27, crown: '#3d5269', foot: '#1c2838', rim: 0.55, peak: 0.62, seed: 1.7 },
  { base: 0.87, height: 0.32, crown: '#1b2735', foot: '#0a111b', rim: 0.48, peak: 0.26, seed: 4.2 },
  { base: 1.22, height: 0.38, crown: '#0e141d', foot: '#04070c', rim: 0.34, peak: 0.78, seed: 8.6 },
];

/** Deterministic 0..1 from an integer, so the ridges are stable. */
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export default function InkField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const still = document.createElement('canvas');
    const sctx = still.getContext('2d');
    if (!sctx) return;

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ── Painted once ──────────────────────────────────────────── */
    const paintStill = () => {
      still.width = canvas.width;
      still.height = canvas.height;
      sctx.setTransform(canvas.width / w, 0, 0, canvas.width / w, 0, 0);

      // Cold night ground, barely lifting toward the base.
      const night = sctx.createLinearGradient(0, 0, 0, h);
      night.addColorStop(0, '#030407');
      night.addColorStop(0.4, '#080e18');
      night.addColorStop(0.72, '#111c2a');
      night.addColorStop(1, '#05080e');
      sctx.fillStyle = night;
      sctx.fillRect(0, 0, w, h);

      // Moonlight haze along the skyline, so the ranges read as cut-outs.
      const haze = sctx.createLinearGradient(0, h * 0.46, 0, h * 0.68);
      haze.addColorStop(0, 'rgba(174,213,234,0)');
      haze.addColorStop(0.6, 'rgba(174,213,234,0.14)');
      haze.addColorStop(1, 'rgba(174,213,234,0)');
      sctx.fillStyle = haze;
      sctx.fillRect(0, h * 0.46, w, h * 0.22);

      // The sun: lacquer red, feathered at the edge by the cold air.
      const sunX = w * 0.68;
      const sunY = h * 0.48;
      const sunR = Math.min(w * 0.125, h * 0.185);
      const bleed = sctx.createRadialGradient(sunX, sunY, sunR * 0.95, sunX, sunY, sunR * 2.2);
      bleed.addColorStop(0, 'rgba(111,21,20,0.34)');
      bleed.addColorStop(1, 'rgba(111,21,20,0)');
      sctx.fillStyle = bleed;
      sctx.fillRect(sunX - sunR * 2.2, sunY - sunR * 2.2, sunR * 4.4, sunR * 4.4);
      const disc = sctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
      disc.addColorStop(0, '#9b1d1b');
      disc.addColorStop(0.9, '#8a1a19');
      disc.addColorStop(1, 'rgba(138,26,25,0)');
      sctx.fillStyle = disc;
      sctx.beginPath();
      sctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      sctx.fill();

      // Three ranges. Each ridgeline is grown by midpoint displacement, so
      // the crags are irregular the way a drawn ridge is, not faceted.
      for (const r of RANGES) {
        const base = h * r.base;
        const amp = h * r.height;
        let pts = [
          { x: -w * 0.12, y: base - amp * 0.22 },
          { x: w * r.peak, y: base - amp },
          { x: w * 1.12, y: base - amp * 0.3 },
        ];
        let rough = amp * 0.6;
        let k = 0;
        for (let lvl = 0; lvl < 6; lvl++) {
          const next = [pts[0]];
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1];
            const b = pts[i];
            next.push(
              {
                x: (a.x + b.x) / 2,
                y: Math.min(base, (a.y + b.y) / 2 + (hash(r.seed * 311 + k++) - 0.5) * rough),
              },
              b,
            );
          }
          pts = next;
          rough *= 0.53;
        }

        const crest = () => {
          sctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) sctx.lineTo(pts[i].x, pts[i].y);
        };

        sctx.beginPath();
        sctx.moveTo(-w * 0.12, base + h * 0.45);
        sctx.lineTo(pts[0].x, pts[0].y);
        crest();
        sctx.lineTo(w * 1.12, base + h * 0.45);
        sctx.closePath();
        const wash = sctx.createLinearGradient(0, base - amp, 0, base + h * 0.12);
        wash.addColorStop(0, r.crown);
        wash.addColorStop(1, r.foot);
        sctx.fillStyle = wash;
        sctx.shadowColor = 'rgba(4,6,10,0.9)';
        sctx.shadowBlur = h * 0.045;
        sctx.shadowOffsetY = -h * 0.008;
        sctx.fill();
        sctx.shadowBlur = 0;
        sctx.shadowOffsetY = 0;

        // Moonlight caught along the top edge.
        sctx.beginPath();
        crest();
        sctx.strokeStyle = `rgba(174,213,234,${r.rim})`;
        sctx.lineWidth = 1.3;
        sctx.stroke();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(Math.min(190, (w * h) / 7600));
      flakes = Array.from({ length: count }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.6 + depth * 2.1,
          vy: 14 + depth * 46,
          sway: 5 + depth * 18,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.26 + depth * 0.52,
        };
      });
      paintStill();
    };

    /* ── Ground fog, drifting along the base ───────────────────── */
    const fog = (t: number) => {
      for (let i = 0; i < 3; i++) {
        const y = h * (0.66 + i * 0.1);
        const bh = h * (0.09 + i * 0.03);
        const drift = ((t * (5 + i * 4)) % (w * 2)) - w * 0.5;
        const g = ctx.createLinearGradient(drift - w * 0.4, 0, drift + w * 0.6, 0);
        g.addColorStop(0, 'rgba(174,213,234,0)');
        g.addColorStop(0.5, `rgba(174,213,234,${0.07 - i * 0.016})`);
        g.addColorStop(1, 'rgba(174,213,234,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, y, w, bh);
      }
    };

    /** Two cold lights in the dark mass. Something down there is awake. */
    const eyes = (t: number) => {
      const ex = w * 0.86;
      const ey = h * 0.9;
      const gap = Math.min(w * 0.03, 38);
      const rw = gap * 0.42;
      const rh = gap * 0.14;
      const open = (t % 6.4) / 6.4 > 0.978 ? 0.08 : 1;
      for (const side of [-1, 1]) {
        const x = ex + side * gap * 0.8;
        const glow = ctx.createRadialGradient(x, ey, 0, x, ey, rw * 4.5);
        glow.addColorStop(0, 'rgba(143,210,247,0.42)');
        glow.addColorStop(1, 'rgba(143,210,247,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, ey, rw * 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(214,240,255,0.9)';
        ctx.beginPath();
        ctx.ellipse(x, ey, rw, rh * open, side * -0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const snow = (t: number, dt: number) => {
      for (const f of flakes) {
        f.y += f.vy * dt;
        if (f.y - f.r > h) {
          f.y = -f.r;
          f.x = Math.random() * w;
        }
        const x = f.x + Math.sin(t * 0.6 + f.phase) * f.sway;
        ctx.fillStyle = `rgba(230,226,218,${f.alpha})`;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let last = performance.now();
    const paint = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      ctx.drawImage(still, 0, 0, w, h);
      fog(t);
      eyes(t);
      snow(t, dt);
      raf = requestAnimationFrame(paint);
    };

    resize();
    if (calm) {
      ctx.drawImage(still, 0, 0, w, h);
      fog(0);
      eyes(0);
      snow(0, 0);
    } else {
      last = performance.now();
      raf = requestAnimationFrame(paint);
    }

    const onResize = () => {
      resize();
      if (calm) {
        ctx.drawImage(still, 0, 0, w, h);
        fog(0);
        eyes(0);
        snow(0, 0);
      }
    };
    window.addEventListener('resize', onResize);

    // Stop painting once the picture has scrolled out of sight.
    const gate = new IntersectionObserver(
      ([entry]) => {
        if (calm) return;
        if (entry.isIntersecting && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(paint);
        } else if (!entry.isIntersecting && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0 },
    );
    gate.observe(canvas);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      gate.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="An ink painting: a blood-red sun behind three snowbound ranges, a pine bough across the corner, and snow falling."
    />
  );
}
