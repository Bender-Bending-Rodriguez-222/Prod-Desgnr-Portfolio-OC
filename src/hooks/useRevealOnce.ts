import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/scroll';

interface UseRevealOnceOptions {
  rootMargin?: string;
}

export function useRevealOnce<T extends HTMLElement>(
  options: UseRevealOnceOptions = {},
) {
  const { rootMargin = '0px 0px -24px 0px' } = options;
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (isVisible) {
      return;
    }

    const element = ref.current;
    if (!element) {
      return;
    }

    const revealIfReached = () => {
      const rect = element.getBoundingClientRect();
      // Reveal if visible OR already scrolled past (direct hash link, fast scroll, back button).
      if (rect.top < window.innerHeight) {
        setIsVisible(true);
        return true;
      }
      return false;
    };

    if (
      prefersReducedMotion() ||
      typeof IntersectionObserver === 'undefined' ||
      revealIfReached()
    ) {
      setIsVisible(true);
      return;
    }

    let disconnected = false;
    const cleanup = () => {
      if (disconnected) {
        return;
      }
      disconnected = true;
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      motionMedia?.removeEventListener('change', handleMotionChange);
    };

    const handleScroll = () => {
      if (revealIfReached()) {
        cleanup();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsVisible(true);
        cleanup();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight
          ) {
            setIsVisible(true);
            cleanup();
            break;
          }
        }
      },
      {
        threshold: 0,
        rootMargin,
      },
    );

    const motionMedia =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    observer.observe(element);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    motionMedia?.addEventListener('change', handleMotionChange);

    return cleanup;
  }, [isVisible, rootMargin]);

  return { ref, isVisible };
}
