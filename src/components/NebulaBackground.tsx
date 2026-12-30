import { useEffect, useRef, useState } from 'react';
import type { Theme } from '../hooks/useTheme';

interface NebulaUniforms {
  size: WebGLUniformLocation | null;
  scale: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  density: WebGLUniformLocation | null;
  glow: WebGLUniformLocation | null;
  alpha: WebGLUniformLocation | null;
  light: WebGLUniformLocation | null;
  lean: WebGLUniformLocation | null;
  shade: WebGLUniformLocation | null;
  a: WebGLUniformLocation | null;
  b: WebGLUniformLocation | null;
}

interface NebulaController {
  redraw: () => void;
  stop: () => void;
}

function startNebula(
  canvas: HTMLCanvasElement,
  getTheme: () => Theme,
  onContextLostChange?: (lost: boolean) => void,
): NebulaController | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null; // a still CSS gradient fills the band instead
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const SPEED = 0.05;
  const DENSITY = 0.8;
  const GLOW = 0.8;
  const THEMES: Record<
    Theme,
    {
      a: [number, number, number];
      b: [number, number, number];
      alpha: number;
      light: number;
      lean: number;
      shade: number;
    }
  > = {
    // two cloud colors, strongest opacity, highlight strength, lean toward color b, extra shading
    dark: { a: [8, 42, 105], b: [14, 89, 174], alpha: 0.62, light: 0.25, lean: 0, shade: 0 },
    light: { a: [64, 224, 208], b: [84, 160, 255], alpha: 0.55, light: 0, lean: 0.12, shade: 1 },
  };
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 size; uniform float scale, time, density, glow, alpha, light, lean, shade; uniform vec3 a, b;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float clouds(vec2 p) { // five layers of noise, each finer and fainter
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < 5; i++) { sum += amp * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.3; amp *= 0.5; }
  return sum;
}
void main() {
  vec2 px = gl_FragCoord.xy / scale, p = (px - 0.5 * size) / 430.0 + 40.0;
  vec2 q = vec2(clouds(p + vec2(0.0, time)), clouds(p + vec2(5.2, 1.3) - time * 0.8));
  vec2 s = vec2(clouds(p + 2.6 * q + vec2(1.7, 9.2) + time * 0.9), clouds(p + 2.6 * q + vec2(8.3, 2.8) - time * 0.7));
  float f = clouds(p + 2.8 * s);
  float gas = smoothstep(0.30, 0.78, f * (0.55 + 0.9 * q.x) * 1.35 * (0.6 + 0.5 * density));
  float wisps = pow(1.0 - abs(2.0 * clouds(p * 1.7 + 3.2 * s) - 1.0), 5.0) * gas;
  vec3 color = mix(a, b, smoothstep(0.36 - lean, 0.62 - lean, s.x + 0.25 * (q.y - 0.5)));
  float body = clamp(gas * 0.85 + wisps * 0.45 * glow, 0.0, 1.0);
  color = mix(color, vec3(1.0), light * glow * wisps * gas);
  body = mix(0.42, 1.0, body); // the band is always filled, so it reads as one shape
  if (shade > 0.0) { // light mode: deep folds, pale gaps and faint white threads, so the smoke keeps its detail on a white page
    float fold = smoothstep(0.34, 0.66, f), haze = smoothstep(0.30, 0.68, clouds(p * 1.5 + 3.0 * s.yx + 4.0));
    float threads = pow(1.0 - abs(2.0 * clouds(p * 2.0 + 3.4 * s) - 1.0), 4.0) * haze;
    color = mix(color, color * vec3(0.30, 0.62, 0.92), shade * 0.9 * smoothstep(0.05, 0.75, fold * haze));
    color = mix(color, vec3(1.0), shade * 0.42 * threads);
    body = mix(body, 0.30 + 0.95 * mix(fold, haze, 0.45), shade * 0.9);
  }
  float o = clamp(body * alpha + (hash(gl_FragCoord.xy) - 0.5) / 160.0, 0.0, 1.0);
  gl_FragColor = vec4(color * o, o);
}`;
  const make = (type: number, src: string): WebGLShader | null => {
    const x = gl.createShader(type);
    if (!x) return null;
    gl.shaderSource(x, src);
    gl.compileShader(x);
    return x;
  };
  let U: NebulaUniforms | null = null;
  let currentProgram: WebGLProgram | null = null;
  let currentVertShader: WebGLShader | null = null;
  let currentFragShader: WebGLShader | null = null;
  let currentBuffer: WebGLBuffer | null = null;
  let w = 0;
  let h = 0;
  let k = 0.5;
  let time = 40;
  let last = 0;
  let frame = 0;
  let visible = false;
  let stopped = false;
  function disposeResources(): void {
    if (gl && !gl.isContextLost()) {
      if (currentBuffer) gl.deleteBuffer(currentBuffer);
      if (currentProgram) gl.deleteProgram(currentProgram);
      if (currentVertShader) gl.deleteShader(currentVertShader);
      if (currentFragShader) gl.deleteShader(currentFragShader);
    }
    currentBuffer = null;
    currentProgram = null;
    currentVertShader = null;
    currentFragShader = null;
    U = null;
  }
  function setup(): boolean {
    if (!gl || stopped) return false;
    disposeResources();
    const prog = gl.createProgram();
    if (!prog) return false;
    const vert = make(gl.VERTEX_SHADER, VERT);
    const frag = make(gl.FRAGMENT_SHADER, FRAG);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      gl.deleteProgram(prog);
      return false;
    }
    currentProgram = prog;
    currentVertShader = vert;
    currentFragShader = frag;
    gl.attachShader(prog, vert);
    gl.attachShader(prog, frag);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      disposeResources();
      return false;
    }
    gl.useProgram(prog);
    const buffer = gl.createBuffer();
    if (!buffer) {
      disposeResources();
      return false;
    }
    currentBuffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'p');
    if (at < 0) {
      disposeResources();
      return false;
    }
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    U = {
      size: gl.getUniformLocation(prog, 'size'),
      scale: gl.getUniformLocation(prog, 'scale'),
      time: gl.getUniformLocation(prog, 'time'),
      density: gl.getUniformLocation(prog, 'density'),
      glow: gl.getUniformLocation(prog, 'glow'),
      alpha: gl.getUniformLocation(prog, 'alpha'),
      light: gl.getUniformLocation(prog, 'light'),
      lean: gl.getUniformLocation(prog, 'lean'),
      shade: gl.getUniformLocation(prog, 'shade'),
      a: gl.getUniformLocation(prog, 'a'),
      b: gl.getUniformLocation(prog, 'b'),
    };
    return true;
  }
  function draw(): void {
    if (stopped || !gl || !U || !w || gl.isContextLost()) return;
    const c = THEMES[getTheme() === 'light' ? 'light' : 'dark'];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.size, w, h);
    gl.uniform1f(U.scale, k);
    gl.uniform1f(U.time, time);
    gl.uniform1f(U.density, DENSITY);
    gl.uniform1f(U.glow, GLOW);
    gl.uniform1f(U.alpha, c.alpha);
    gl.uniform1f(U.light, c.light);
    gl.uniform1f(U.lean, c.lean);
    gl.uniform1f(U.shade, c.shade);
    gl.uniform3fv(
      U.a,
      c.a.map((v) => v / 255),
    );
    gl.uniform3fv(
      U.b,
      c.b.map((v) => v / 255),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function resize(): void {
    if (stopped) return;
    const box = canvas.getBoundingClientRect();
    w = box.width;
    h = box.height;
    k = Math.min(0.5, 1000 / Math.max(w, h)); // half resolution is enough for smoke and keeps it light
    canvas.width = Math.max(1, Math.round(w * k));
    canvas.height = Math.max(1, Math.round(h * k));
    draw();
  }
  function loop(now: number): void {
    if (stopped) return;
    frame = requestAnimationFrame(loop);
    if (now - last < 32) return; // about 30 frames a second
    time += Math.min(0.1, (now - last) / 1000) * SPEED * 0.3;
    last = now;
    draw();
  }
  function update(): void {
    if (stopped) return;
    cancelAnimationFrame(frame);
    frame = 0;
    if (still.matches) return draw();
    if (visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }
  const lost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
    currentBuffer = null;
    currentProgram = null;
    currentVertShader = null;
    currentFragShader = null;
    U = null;
    onContextLostChange?.(true);
  };
  const restored = () => {
    if (stopped) return;
    if (setup()) {
      onContextLostChange?.(false);
      resize();
      update();
    }
  };
  if (!setup()) return null;
  const sizes = new ResizeObserver(resize);
  const views = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    update();
  });
  sizes.observe(canvas);
  views.observe(canvas);
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  document.addEventListener('visibilitychange', update);
  still.addEventListener('change', update);
  resize();
  return {
    redraw: draw,
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      frame = 0;
      sizes.disconnect();
      views.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      document.removeEventListener('visibilitychange', update);
      still.removeEventListener('change', update);
      disposeResources();
    },
  };
}

interface NebulaBackgroundProps {
  theme: Theme;
}

export function NebulaBackground({ theme }: NebulaBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<Theme>(theme);
  const controllerRef = useRef<NebulaController | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
    controllerRef.current?.redraw();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const controller = startNebula(canvas, () => themeRef.current, setContextLost);
    if (!controller) {
      setUseFallback(true);
      return;
    }

    controllerRef.current = controller;
    return () => {
      controller.stop();
      controllerRef.current = null;
    };
  }, []);

  if (useFallback) {
    return (
      <div
        aria-hidden="true"
        className="nebula-band nebula-fallback"
      />
    );
  }

  return (
    <>
      {contextLost && (
        <div
          aria-hidden="true"
          className="nebula-band nebula-fallback"
        />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={contextLost ? 'nebula-band invisible' : 'nebula-band'}
      />
    </>
  );
}
