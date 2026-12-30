import { useEffect, useImperativeHandle, useRef, type RefObject } from 'react';
import { prefersReducedMotion } from '../lib/scroll';

export type WipeDirection = 'to-case-study' | 'to-home';

export interface PageWipeHandle {
  isWiping: () => boolean;
  wipe: (
    direction: WipeDirection,
    commitRoute: () => void,
    afterCommitScroll: () => void,
  ) => void;
}

interface PageWipeProps {
  wipeRef: RefObject<PageWipeHandle | null>;
}

const WIPE_DURATION_MS = 500;
const WIPE_EASING = 'cubic-bezier(0.7, 0, 0.25, 1)';
const MIN_COVER_HOLD_MS = 60;

function waitFrames(count: number): Promise<void> {
  return new Promise((resolve) => {
    const step = (remaining: number) => {
      if (remaining <= 0) {
        resolve();
        return;
      }
      window.requestAnimationFrame(() => step(remaining - 1));
    };
    step(count);
  });
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function animatePanel(
  panel: HTMLElement,
  fromTransform: string,
  toTransform: string,
): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    // Safety fallback so the wipe can never stall and leave the screen covered.
    const safetyTimer = window.setTimeout(done, WIPE_DURATION_MS + 120);

    try {
      const animation = panel.animate(
        [{ transform: fromTransform }, { transform: toTransform }],
        {
          duration: WIPE_DURATION_MS,
          easing: WIPE_EASING,
          fill: 'forwards',
        },
      );
      animation.finished
        .then(() => {
          window.clearTimeout(safetyTimer);
          done();
        })
        .catch(() => {
          window.clearTimeout(safetyTimer);
          done();
        });
    } catch {
      window.clearTimeout(safetyTimer);
      panel.style.transform = toTransform;
      done();
    }
  });
}

export function PageWipe({ wipeRef }: PageWipeProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const isWipingRef = useRef(false);

  useEffect(() => {
    return () => {
      isWipingRef.current = false;
    };
  }, []);

  useImperativeHandle(
    wipeRef,
    () => ({
      isWiping: () => isWipingRef.current,
      wipe: (direction, commitRoute, afterCommitScroll) => {
        if (isWipingRef.current) {
          return;
        }

        const panel = panelRef.current;
        if (!panel || prefersReducedMotion()) {
          commitRoute();
          window.requestAnimationFrame(() => {
            afterCommitScroll();
          });
          return;
        }

        isWipingRef.current = true;

        const fromOffscreen =
          direction === 'to-case-study'
            ? 'translateX(100%)'
            : 'translateX(-100%)';
        const toOffscreen =
          direction === 'to-case-study'
            ? 'translateX(-100%)'
            : 'translateX(100%)';

        const run = async () => {
          // Prepare panel off-screen in the entry position before showing.
          panel.getAnimations().forEach((anim) => anim.cancel());
          panel.style.transform = fromOffscreen;
          panel.classList.add('is-active');

          try {
            // Step 1: slide in until covering everything (500ms).
            await animatePanel(panel, fromOffscreen, 'translateX(0%)');
            panel.style.transform = 'translateX(0%)';

            // Step 2: change route & scroll instantly while covered; wait for render + >= 60ms.
            const coverStart = performance.now();
            commitRoute();
            await waitFrames(2);
            afterCommitScroll();
            await waitFrames(1);

            const elapsed = performance.now() - coverStart;
            if (elapsed < MIN_COVER_HOLD_MS) {
              await waitMs(MIN_COVER_HOLD_MS - elapsed);
            }

            // Step 3: continue in the same direction off screen (500ms).
            await animatePanel(panel, 'translateX(0%)', toOffscreen);
          } catch {
            // Always clean up and uncover even if an unexpected error occurs.
          } finally {
            panel.getAnimations().forEach((anim) => anim.cancel());
            panel.classList.remove('is-active');
            panel.style.transform = fromOffscreen;
            isWipingRef.current = false;
          }
        };

        void run();
      },
    }),
    [],
  );

  return (
    <div
      ref={panelRef}
      aria-hidden="true"
      className="page-wipe-panel"
    />
  );
}
