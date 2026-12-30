/**
 * Lightweight route matcher for home, case studies, preview image, and not-found URLs.
 */

export const HOME_PATH = '/';
export const CASE_STUDY_PREFIX = '/projects/';
export const PREVIEW_IMAGE_PATH = '/preview-image';

export type AppRoute =
  | { type: 'home' }
  | { type: 'case-study'; slug: string }
  | { type: 'preview-image' }
  | { type: 'not-found' };

export function parseRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || HOME_PATH;

  if (normalized === HOME_PATH) {
    return { type: 'home' };
  }

  if (normalized === PREVIEW_IMAGE_PATH) {
    return { type: 'preview-image' };
  }

  if (normalized.startsWith(CASE_STUDY_PREFIX)) {
    const slug = normalized.slice(CASE_STUDY_PREFIX.length);
    if (slug.length > 0 && !slug.includes('/')) {
      return { type: 'case-study', slug };
    }
  }

  return { type: 'not-found' };
}
