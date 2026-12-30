import { useEffect, useRef, type RefObject } from 'react';
import type { Theme } from '../hooks/useTheme';
import { prefersReducedMotion } from '../lib/scroll';

interface CustomPointerProps {
  theme: Theme;
  isDialogOpen: boolean;
  dialogRef: RefObject<HTMLDialogElement | null>;
}

const TEXT_INPUT_SELECTOR =
  'input:not([type]), input[type="text"], input[type="email"], input[type="search"], input[type="url"], input[type="tel"], input[type="password"], textarea';

function isOverInvertedSurface(x: number, y: number): boolean {
  const ctaButtons = document.querySelectorAll<HTMLElement>('.cta-primary');
  for (const btn of ctaButtons) {
    const rect = btn.getBoundingClientRect();
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      x >= rect.left &&
      x <= rect.right &&
      y >= rect.top &&
      y <= rect.bottom
    ) {
      return true;
    }
  }

  const thumbs = document.querySelectorAll<HTMLElement>('.theme-switch-thumb');
  for (const thumb of thumbs) {
    const rect = thumb.getBoundingClientRect();
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      x >= rect.left &&
      x <= rect.right &&
      y >= rect.top &&
      y <= rect.bottom
    ) {
      return true;
    }
  }

  return false;
}

export function CustomPointer({
  theme,
  isDialogOpen,
  dialogRef,
}: CustomPointerProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const lastPosRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  // Reparent the pointer element inside the native <dialog> while it is open so it sits in the top layer.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) {
      return;
    }

    const dialog = dialogRef.current;
    if (isDialogOpen && dialog && dialog.open) {
      dialog.appendChild(layer);
    } else if (layer.parentElement !== document.body) {
      document.body.appendChild(layer);
    }

    return () => {
      if (layer.parentElement && layer.parentElement !== document.body) {
        document.body.appendChild(layer);
      }
    };
  }, [dialogRef, isDialogOpen]);

  // Re-check inverted surface contrast right after theme changes.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || !lastPosRef.current.active) {
      return;
    }
    const { x, y } = lastPosRef.current;
    layer.classList.toggle('is-inverted', isOverInvertedSurface(x, y));
  }, [theme]);

  useEffect(() => {
    const layer = layerRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!layer || !dot || !ring || typeof window.matchMedia === 'undefined') {
      return;
    }

    const pointerMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');

    let enabled = pointerMedia.matches;
    let rafId = 0;
    let lastTime = 0;
    let targetX = -9999;
    let targetY = -9999;
    let ringX = -9999;
    let ringY = -9999;
    let initialized = false;
    let isVisible = false;

    const applyDot = (x: number, y: number) => {
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const applyRing = (x: number, y: number) => {
      ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const step = (now: number) => {
      const seconds = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const factor = 1 - Math.exp(-seconds * 16);
      ringX += (targetX - ringX) * factor;
      ringY += (targetY - ringY) * factor;

      if (Math.hypot(targetX - ringX, targetY - ringY) < 0.05) {
        ringX = targetX;
        ringY = targetY;
        applyRing(ringX, ringY);
        rafId = 0;
        return;
      }

      applyRing(ringX, ringY);
      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (rafId === 0) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const hide = () => {
      isVisible = false;
      lastPosRef.current.active = false;
      layer.classList.remove('is-visible');
    };

    const syncCursorClass = () => {
      enabled = pointerMedia.matches;
      document.documentElement.classList.toggle('has-custom-pointer', enabled);
      if (!enabled) {
        stopLoop();
        hide();
        layer.style.display = 'none';
      } else {
        layer.style.display = 'block';
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!enabled || event.pointerType === 'touch') {
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;
      lastPosRef.current = { x: targetX, y: targetY, active: true };

      const target = event.target as Element | null;
      const overTextField = Boolean(
        target && target.closest && target.closest(TEXT_INPUT_SELECTOR),
      );

      if (overTextField) {
        hide();
        ringX = targetX;
        ringY = targetY;
        applyDot(targetX, targetY);
        applyRing(ringX, ringY);
        stopLoop();
        return;
      }

      layer.classList.toggle(
        'is-inverted',
        isOverInvertedSurface(targetX, targetY),
      );

      applyDot(targetX, targetY);

      if (!initialized || prefersReducedMotion()) {
        initialized = true;
        ringX = targetX;
        ringY = targetY;
        applyRing(ringX, ringY);
        stopLoop();
      } else {
        startLoop();
      }

      if (!isVisible) {
        isVisible = true;
        layer.classList.add('is-visible');
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!enabled || event.pointerType === 'touch' || prefersReducedMotion()) {
        return;
      }

      const target = event.target as Element | null;
      if (target && target.closest && target.closest(TEXT_INPUT_SELECTOR)) {
        return;
      }

      // Restart pulse animation cleanly on rapid clicks.
      ring.classList.remove('is-pulsing');
      void ring.offsetWidth;
      ring.classList.add('is-pulsing');

      // Re-check inverted surface right on click (e.g. clicking the theme switch thumb).
      window.requestAnimationFrame(() => {
        if (lastPosRef.current.active) {
          layer.classList.toggle(
            'is-inverted',
            isOverInvertedSurface(lastPosRef.current.x, lastPosRef.current.y),
          );
        }
      });
    };

    const handlePointerLeave = () => {
      hide();
      stopLoop();
    };

    const handleMotionChange = () => {
      if (motionMedia.matches) {
        stopLoop();
        ring.classList.remove('is-pulsing');
        ringX = targetX;
        ringY = targetY;
        applyRing(ringX, ringY);
      }
    };

    // Place initially in document.body so it sits cleanly above the regular page.
    if (layer.parentElement !== document.body) {
      document.body.appendChild(layer);
    }

    syncCursorClass();

    pointerMedia.addEventListener('change', syncCursorClass);
    motionMedia.addEventListener('change', handleMotionChange);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('blur', handlePointerLeave);
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      stopLoop();
      document.documentElement.classList.remove('has-custom-pointer');
      pointerMedia.removeEventListener('change', syncCursorClass);
      motionMedia.removeEventListener('change', handleMotionChange);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', handlePointerLeave);
      document.documentElement.removeEventListener(
        'pointerleave',
        handlePointerLeave,
      );
    };
  }, []);

  return (
    <div ref={layerRef} aria-hidden="true" className="custom-pointer-layer">
      <span ref={ringRef} className="custom-pointer-ring" />
      <span ref={dotRef} className="custom-pointer-dot" />
    </div>
  );
}
