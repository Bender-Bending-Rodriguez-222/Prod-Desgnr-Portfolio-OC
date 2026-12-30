import { useEffect, useRef } from 'react';
import type { Theme } from '../hooks/useTheme';

interface ParticleDot {
  r: number;
  a: number;
  h: number;
  speed: number;
  size: number;
  color: number;
  alpha: number;
  px: number;
  py: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  hot: number;
}

interface BlastPoint {
  x: number;
  y: number;
}

interface OrbitOrb {
  el: HTMLSpanElement;
  x: number;
  y: number;
  age: number;
  r?: number;
  a?: number;
  h?: number;
  speed?: number;
}

interface ParticleFieldController {
  redraw: () => void;
  stop: () => void;
}

function startParticleField(
  canvas: HTMLCanvasElement,
  getTheme: () => Theme,
): ParticleFieldController {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      redraw: () => {},
      stop: () => {},
    };
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const COLORS: Record<Theme, string[]> = {
    dark: [
      '#22F0F0',
      '#06B6D4',
      '#0E7FA3',
      '#06B6D4',
      '#0E7FA3',
      '#3B82F6',
      '#6D78E8',
    ],
    light: [
      '#0097AF',
      '#00ADC7',
      '#00A3BC',
      '#1987E2',
      '#1478CC',
      '#1987E2',
      '#2B93EA',
    ],
  };
  // Rings: radius, thickness, number of particles. Distances are relative to the camera.
  const RINGS: Array<[number, number, number]> = [
    [0.276, 0.02, 2210],
    [0.452, 0.026, 2730],
    [0.668, 0.032, 1950],
    [0.948, 0.038, 1690],
    [1.268, 0.045, 1430],
  ];
  const LIT: Record<Theme, string> = { dark: '#F0FFFF', light: '#01030A' };
  const POWER: Record<Theme, number> = { dark: 0.6, light: 1 };
  const hex = (c: string): number[] =>
    [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a: string, b: string, t: number): string =>
    'rgb(' +
    hex(a)
      .map((v, i) => Math.round(v + (hex(b)[i] - v) * t))
      .join(',') +
    ')';
  const SHADES: Record<Theme, string[]> = { dark: [], light: [] };
  for (const t of ['dark', 'light'] as Theme[]) {
    SHADES[t] = COLORS[t].flatMap((c) =>
      [0, 1, 2, 3, 4, 5, 6].map((n) => mix(c, LIT[t], (n / 6) * POWER[t])),
    );
  }
  const small = innerWidth < 1024;
  const rand = Math.random;
  const bell = (): number => (rand() + rand() + rand() - 1.5) / 1.5;
  const dots: ParticleDot[] = [];
  for (let i = 0; i < (small ? 975 : 1950); i++) {
    const r = 0.1035 * Math.pow(rand(), 1.5);
    const a = rand() * 6.283;
    const b = Math.acos(2 * rand() - 1);
    dots.push({
      r: r * Math.sin(b),
      a,
      h: r * Math.cos(b),
      speed: 0.25,
      size: 1.1 + rand() * 0.8,
      color: r < 0.027 ? 0 : rand() < 0.6 ? 1 : 2,
      alpha: 0.95 - r * 4.44,
      px: 0,
      py: 0,
      bx: 0,
      by: 0,
      vx: 0,
      vy: 0,
      hot: 0,
    });
  }
  RINGS.forEach(([radius, width, count], ring) => {
    for (let i = 0; i < (small ? count / 2 : count); i++) {
      dots.push({
        r: radius + bell() * width,
        a: rand() * 6.283,
        h: bell() * width * 0.5,
        speed: 0.05 / Math.sqrt(radius),
        size: 0.9 + rand() * 0.9,
        color: rand() < 0.2 ? 3 : rand() < 0.4 ? 4 : rand() < 0.6 ? 5 : 6,
        alpha: (0.5 + rand() * 0.5) * (1 - ring * 0.08),
        px: 0,
        py: 0,
        bx: 0,
        by: 0,
        vx: 0,
        vy: 0,
        hot: 0,
      });
    }
  });
  dots.sort((p, q) => Math.max(2, p.color) - Math.max(2, q.color)); // center colors stay mixed, so the bright core shows through

  let w = 0;
  let h = 0;
  let time = 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  let stopped = false;
  const mouse = { x: -9999, y: -9999 };
  let blast: BlastPoint | null = null;
  let orbs: OrbitOrb[] = []; // the latest click point, and the orbs it left
  const TILT = 0.373;
  const sin = Math.sin(TILT);
  const cos = Math.cos(TILT);
  const TURN = (20 * Math.PI) / 180;
  const ts = Math.sin(TURN);
  const tc = Math.cos(TURN);

  function addOrb(x: number, y: number): void {
    // 8px orb (gone after 4 seconds) over a 48px glow (gone after 6): both start at the click point and ride the orbit
    const el = document.createElement('span');
    const dot = (size: number, fade: string): string =>
      `<i style="position:absolute;left:${-size / 2}px;top:${-size / 2}px;width:${size}px;height:${size}px;background:currentColor;-webkit-mask:radial-gradient(closest-side,${fade});mask:radial-gradient(closest-side,${fade})"></i>`;
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText =
      'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none';
    el.innerHTML =
      dot(
        48,
        '#000 22%,rgba(0,0,0,0.74) 40%,rgba(0,0,0,0.38) 60%,rgba(0,0,0,0.1) 82%,transparent',
      ) +
      dot(
        16,
        '#000 12%,rgba(0,0,0,0.82) 30%,rgba(0,0,0,0.5) 50%,rgba(0,0,0,0.16) 74%,transparent',
      );
    el.style.transform = `translate(${x}px,${y}px)`;
    canvas.after(el);
    orbs.push({ el, x, y, age: 0 });
  }

  function moveOrbs(dt: number, cx: number, cy: number, zoom: number): void {
    const orbColor = getTheme() !== 'light' ? '#CCFFFF' : '#262626';
    for (const o of orbs) {
      if (o.r === undefined || o.a === undefined || o.h === undefined || o.speed === undefined) {
        // place the click point on the tilted orbit
        const dx = o.x - cx;
        const dy = o.y - cy;
        const fx = (dx * tc - dy * ts) / zoom;
        const fy = (dx * ts + dy * tc) / zoom;
        const flat = cos * fy + sin;
        const depth = flat > 0 ? Math.min(2.2, sin / flat) : 2.2;
        const x = fx * depth;
        const z = sin * fy * depth - cos * (depth - 1);
        o.h = cos * fy * depth + sin * (depth - 1);
        o.r = Math.hypot(x, z);
        o.a = Math.atan2(z, x);
        o.speed = Math.min(0.25, 0.05 / Math.sqrt(o.r || 1));
      }
      o.age += dt;
      o.a += dt * o.speed;
      const z = Math.sin(o.a) * o.r;
      const s = zoom / Math.max(0.12, 1 - z * cos + o.h * sin);
      const fx = Math.cos(o.a) * o.r * s;
      const fy = (z * sin + o.h * cos) * s;
      o.el.style.transform = `translate(${cx + fx * tc + fy * ts}px,${cy - fx * ts + fy * tc}px)`;
      o.el.style.color = orbColor;
      const glowEl = o.el.children[0] as HTMLElement | undefined;
      const orbEl = o.el.children[1] as HTMLElement | undefined;
      if (glowEl) {
        glowEl.style.opacity = String(0.8 * Math.max(0, 1 - o.age / 6)); // glow
      }
      if (orbEl) {
        orbEl.style.opacity = String(Math.max(0, 1 - o.age / 4)); // orb
      }
      if (o.age >= 6) {
        o.el.remove();
      }
    }
    orbs = orbs.filter((o) => o.age < 6);
  }

  function clearOrbs(): void {
    for (const o of orbs) {
      o.el.remove();
    }
    orbs = [];
  }

  function draw(dt: number): void {
    if (!ctx || stopped || w <= 0 || h <= 0) return;
    time += dt;
    const phone = w < 1024;
    const cx = w * (phone ? 0.5 : 0.625);
    const cy = h * (phone ? 0.48 : 0.384);
    const zoom = phone ? 430 : Math.min(760, w * 0.36);
    const dark = getTheme() !== 'light';
    const shades = SHADES[dark ? 'dark' : 'light'];

    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(
      cx,
      cy,
      0,
      cx,
      cy,
      zoom * (dark ? 0.63 : 0.882),
    );
    glow.addColorStop(
      0,
      dark ? 'rgba(6,182,212,0.312)' : 'rgba(96,180,255,0.6)',
    );
    glow.addColorStop(1, dark ? 'rgba(6,182,212,0)' : 'rgba(96,180,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const push = 1 - Math.exp(-dt * 6);
    let shade = -1;
    for (const d of dots) {
      const a = d.a + time * d.speed;
      const x = Math.cos(a) * d.r;
      const z = Math.sin(a) * d.r;
      const depth = 1 - z * cos + d.h * sin;
      if (depth < 0.12) continue;
      const s = zoom / depth;
      const fx = x * s;
      const fy = (z * sin + d.h * cos) * s;
      let sx = cx + fx * tc + fy * ts;
      let sy = cy - fx * ts + fy * tc;
      if (sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) continue;
      const dx = sx - mouse.x;
      const dy = sy - mouse.y;
      const dist = Math.hypot(dx, dy);
      const force = dist < 130 ? Math.pow(1 - dist / 130, 2) * 46 : 0;
      d.px += ((dist ? dx / dist : 0) * force - d.px) * push;
      d.py += ((dist ? dy / dist : 0) * force - d.py) * push;
      if (blast) {
        const ex = sx - blast.x;
        const ey = sy - blast.y;
        const far = Math.hypot(ex, ey) || 1;
        if (far < 140) {
          const kick =
            Math.pow(1 - far / 140, 1.4) * 450 * (0.55 + d.size * 0.35);
          if (far < 98) d.hot = 1;
          d.vx += (ex / far) * kick;
          d.vy += (ey / far) * kick;
        }
      }
      if (d.vx || d.vy || d.bx || d.by) {
        // spring back past the resting point, then settle (at half speed)
        const t = dt * 0.5;
        d.vx += (-70 * d.bx - 5.5 * d.vx) * t;
        d.vy += (-70 * d.by - 5.5 * d.vy) * t;
        d.bx += d.vx * t;
        d.by += d.vy * t;
        if (
          Math.abs(d.bx) + Math.abs(d.by) < 0.05 &&
          Math.abs(d.vx) + Math.abs(d.vy) < 1
        ) {
          d.bx = d.by = d.vx = d.vy = 0;
        }
      }
      sx += d.px + d.bx;
      sy += d.py + d.by;
      const lit = Math.min(1, Math.hypot(d.px, d.py) / 14);
      const next = d.color * 7 + Math.round(lit * 6);
      if (d.hot > 0.01) {
        // turn pure white (dark mode) or pure black (light mode), then fade back over about eight seconds
        const parts = shades[next].match(/\d+/g);
        if (parts) {
          ctx.fillStyle =
            'rgb(' +
            parts
              .map((v) => Math.round(+v + ((dark ? 255 : 0) - +v) * d.hot))
              .join(',') +
            ')';
        }
        shade = -1;
      } else if (next !== shade) {
        shade = next;
        ctx.fillStyle = shades[shade];
      }
      const size = d.size * Math.min(2.2, Math.max(0.75, 0.55 + 0.6 / depth));
      const alpha = Math.min(1, d.alpha * Math.min(1, 0.45 + 0.5 / depth));
      ctx.globalAlpha =
        alpha +
        (1 - alpha) * Math.max(d.hot, lit * (dark ? POWER.dark : POWER.light));
      d.hot *= Math.exp(-dt * 0.425);
      ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
    }
    if (dt) blast = null;
    moveOrbs(dt, cx, cy, zoom);
  }

  function resize(): void {
    if (!ctx || stopped) return;
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width;
    h = box.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(0);
  }

  function loop(now: number): void {
    if (stopped) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(dt);
    frame = requestAnimationFrame(loop);
  }

  function update(): void {
    cancelAnimationFrame(frame);
    frame = 0;
    if (stopped) return;
    if (still.matches) {
      mouse.x = mouse.y = -9999;
      clearOrbs();
      draw(0);
      return;
    }
    if (visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }

  function onMove(e: PointerEvent): void {
    if (stopped || !visible || document.hidden || e.pointerType === 'touch' || still.matches) return;
    const box = canvas.getBoundingClientRect();
    mouse.x = e.clientX - box.left;
    mouse.y = e.clientY - box.top;
  }

  function onClick(e: MouseEvent): void {
    if (
      stopped ||
      !visible ||
      document.hidden ||
      still.matches ||
      e
        .composedPath()
        .some(
          (n) =>
            n instanceof Element &&
            n.matches('a, button, input, textarea, select'),
        )
    ) {
      return;
    }
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    if (x >= 0 && y >= 0 && x <= box.width && y <= box.height) {
      blast = { x, y };
      addOrb(x, y);
    }
  }

  function onLeave(): void {
    mouse.x = -9999;
    mouse.y = -9999;
  }

  const sizes = new ResizeObserver(resize);
  const views = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    update();
  });
  sizes.observe(canvas);
  views.observe(canvas);
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('click', onClick);
  document.documentElement.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', update);
  still.addEventListener('change', update);
  resize();

  return {
    redraw: () => draw(0),
    stop() {
      stopped = true;
      clearOrbs();
      cancelAnimationFrame(frame);
      frame = 0;
      sizes.disconnect();
      views.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('click', onClick);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', update);
      still.removeEventListener('change', update);
    },
  };
}

interface ParticleFieldProps {
  theme: Theme;
}

export function ParticleField({ theme }: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<Theme>(theme);
  const controllerRef = useRef<ParticleFieldController | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    controllerRef.current?.redraw();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const controller = startParticleField(canvas, () => themeRef.current);
    controllerRef.current = controller;

    return () => {
      controller.stop();
      controllerRef.current = null;
    };
  }, []);

  return (
    <div className="particle-field-fade pointer-events-none absolute inset-0 z-0">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="particle-canvas pointer-events-none block h-full w-full"
      />
    </div>
  );
}
