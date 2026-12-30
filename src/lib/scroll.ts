import type { SectionId } from '../content/siteContent';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollToSection(sectionId: SectionId): void {
  const target = document.getElementById(sectionId);
  if (!target) {
    return;
  }

  const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';

  if (sectionId === 'top') {
    window.scrollTo({ top: 0, behavior });
  } else {
    target.scrollIntoView({ behavior, block: 'start' });
  }

  if (window.history && window.history.replaceState) {
    const nextHash = sectionId === 'top' ? '#top' : `#${sectionId}`;
    window.history.replaceState(null, '', nextHash);
  }
}

export function scrollToInstantY(top: number): void {
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  window.scrollTo(0, Math.max(0, top));
  html.style.scrollBehavior = previous;
}

export function scrollToSectionInstant(sectionId: SectionId): void {
  if (sectionId === 'top') {
    scrollToInstantY(0);
    return;
  }

  const target = document.getElementById(sectionId);
  if (!target) {
    scrollToInstantY(0);
    return;
  }

  const headerOffset =
    parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(
        '--header-height',
      ),
    ) || 80;
  const top = Math.max(
    0,
    target.getBoundingClientRect().top + window.scrollY - headerOffset,
  );
  scrollToInstantY(top);
}
