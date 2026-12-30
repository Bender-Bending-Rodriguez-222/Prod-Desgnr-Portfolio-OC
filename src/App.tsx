/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ContactDialog } from './components/ContactDialog';
import { CustomPointer } from './components/CustomPointer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PageWipe, type PageWipeHandle } from './components/PageWipe';
import {
  SITE_CONTENT,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  VISIBLE_PROJECTS,
  type SectionId,
} from './content/siteContent';
import { useTheme } from './hooks/useTheme';
import {
  CASE_STUDY_PREFIX,
  HOME_PATH,
  parseRoute,
  type AppRoute,
} from './lib/routes';
import {
  scrollToInstantY,
  scrollToSection,
  scrollToSectionInstant,
} from './lib/scroll';
import { HomePage } from './pages/HomePage';

const ProjectPage = lazy(() =>
  import('./pages/ProjectPage').then((module) => ({
    default: module.ProjectPage,
  })),
);

const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({
    default: module.NotFoundPage,
  })),
);

const PreviewImagePage = lazy(() =>
  import('./pages/PreviewImagePage').then((module) => ({
    default: module.PreviewImagePage,
  })),
);

interface HistoryState {
  scrollY?: number;
}

function setMetaContent(
  selector: string,
  content: string,
  attribute: 'name' | 'property',
  key: string,
): void {
  let meta = document.querySelector<HTMLMetaElement>(selector);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function setCanonicalHref(href: string): void {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window === 'undefined'
      ? { type: 'home' }
      : parseRoute(window.location.pathname),
  );
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const contactNameInputRef = useRef<HTMLInputElement | null>(null);
  const contactReturnFocusRef = useRef<HTMLElement | null>(null);
  const wipeRef = useRef<PageWipeHandle | null>(null);
  const currentRouteRef = useRef<AppRoute>(route);

  useEffect(() => {
    currentRouteRef.current = route;
  }, [route]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const nextRoute = parseRoute(window.location.pathname);
      const prevRoute = currentRouteRef.current;
      const state = event.state as HistoryState | null;

      const isPageChange =
        prevRoute.type !== nextRoute.type ||
        (prevRoute.type === 'case-study' &&
          nextRoute.type === 'case-study' &&
          prevRoute.slug !== nextRoute.slug);

      if (!isPageChange) {
        return;
      }

      const targetScroll = () => {
        if (typeof state?.scrollY === 'number') {
          scrollToInstantY(state.scrollY);
          return;
        }
        if (nextRoute.type === 'home' && window.location.hash) {
          const hashId = window.location.hash.slice(1) as SectionId;
          if (['top', 'projects', 'about', 'contact'].includes(hashId)) {
            scrollToSectionInstant(hashId);
            return;
          }
        }
        scrollToInstantY(0);
      };

      const direction =
        nextRoute.type === 'case-study' ? 'to-case-study' : 'to-home';

      if (wipeRef.current && !wipeRef.current.isWiping()) {
        wipeRef.current.wipe(
          direction,
          () => setRoute(nextRoute),
          targetScroll,
        );
      } else {
        setRoute(nextRoute);
        window.requestAnimationFrame(targetScroll);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigateHome = useCallback((sectionId: SectionId) => {
    if (wipeRef.current?.isWiping()) {
      return;
    }

    if (currentRouteRef.current.type !== 'home') {
      const nextUrl =
        sectionId === 'top' ? HOME_PATH : `${HOME_PATH}#${sectionId}`;
      const commit = () => {
        window.history.pushState(null, '', nextUrl);
        setRoute({ type: 'home' });
      };
      const scroll = () => {
        scrollToSectionInstant(sectionId);
      };

      if (wipeRef.current) {
        wipeRef.current.wipe('to-home', commit, scroll);
      } else {
        commit();
        window.requestAnimationFrame(scroll);
      }
      return;
    }

    scrollToSection(sectionId);
  }, []);

  const handleNavigateProject = useCallback((slug: string) => {
    if (wipeRef.current?.isWiping()) {
      return;
    }

    const prevRoute = currentRouteRef.current;
    if (prevRoute.type === 'case-study' && prevRoute.slug === slug) {
      scrollToSection('top');
      return;
    }

    // Save exact current scroll offset so browser Back returns to the previous spot.
    const currentState = (window.history.state as HistoryState | null) ?? {};
    window.history.replaceState(
      { ...currentState, scrollY: window.scrollY },
      '',
      window.location.href,
    );

    const commit = () => {
      window.history.pushState(
        { scrollY: 0 },
        '',
        `${CASE_STUDY_PREFIX}${slug}`,
      );
      setRoute({ type: 'case-study', slug });
    };
    const scroll = () => {
      scrollToInstantY(0);
    };

    if (wipeRef.current) {
      wipeRef.current.wipe('to-case-study', commit, scroll);
    } else {
      commit();
      window.requestAnimationFrame(scroll);
    }
  }, []);

  const handleBackToProjects = useCallback(() => {
    handleNavigateHome('projects');
  }, [handleNavigateHome]);

  const handleBackToHome = useCallback(() => {
    handleNavigateHome('top');
  }, [handleNavigateHome]);

  const handleOpenContactDialog = useCallback(
    (returnFocusEl: HTMLElement | null) => {
      contactReturnFocusRef.current = returnFocusEl;
      setIsContactDialogOpen(true);
    },
    [],
  );

  const handleCloseContactDialog = useCallback(() => {
    setIsContactDialogOpen(false);
  }, []);

  const handleFocusContactName = useCallback(() => {
    window.requestAnimationFrame(() => {
      contactNameInputRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const isPreviewImage = route.type === 'preview-image';
  const activeProject =
    route.type === 'case-study'
      ? VISIBLE_PROJECTS.find((item) => item.slug === route.slug)
      : undefined;
  const isHomePage = route.type === 'home';
  const isCaseStudyPage = Boolean(activeProject);
  const isNotFoundPage = !isPreviewImage && !isHomePage && !isCaseStudyPage;

  useEffect(() => {
    const pageTitle = activeProject
      ? `${activeProject.title} | Oscar Corral`
      : isNotFoundPage
        ? SITE_CONTENT.notFound.title
        : SITE_TITLE;

    const pageDescription = activeProject
      ? activeProject.caseStudy.summary
      : isNotFoundPage
        ? SITE_CONTENT.notFound.message
        : SITE_DESCRIPTION;

    document.title = pageTitle;
    setMetaContent('meta[name="description"]', pageDescription, 'name', 'description');
    setMetaContent('meta[property="og:title"]', pageTitle, 'property', 'og:title');
    setMetaContent(
      'meta[property="og:description"]',
      pageDescription,
      'property',
      'og:description',
    );
    setMetaContent('meta[name="twitter:title"]', pageTitle, 'name', 'twitter:title');
    setMetaContent(
      'meta[name="twitter:description"]',
      pageDescription,
      'name',
      'twitter:description',
    );

    const baseUrl = SITE_URL.trim().replace(/\/+$/, '');
    if (baseUrl && !isNotFoundPage && !isPreviewImage) {
      const pagePath = activeProject
        ? `${CASE_STUDY_PREFIX}${activeProject.slug}`
        : HOME_PATH;
      const canonical = `${baseUrl}${pagePath}`;
      setCanonicalHref(canonical);
      setMetaContent('meta[property="og:url"]', canonical, 'property', 'og:url');
    } else {
      document.querySelector('link[rel="canonical"]')?.remove();
      document.querySelector('meta[property="og:url"]')?.remove();
    }
  }, [activeProject, isNotFoundPage, isPreviewImage]);

  if (isPreviewImage) {
    return (
      <Suspense fallback={null}>
        <PreviewImagePage />
      </Suspense>
    );
  }

  return (
    <div className="relative min-h-[100svh] w-full overflow-clip">
      <a href="#main-content" className="skip-to-content">
        {SITE_CONTENT.skipToContent}
      </a>

      {/* Fixed Header */}
      <Header
        theme={theme}
        isHomePage={isHomePage}
        isCaseStudyPage={isCaseStudyPage}
        onToggleTheme={toggleTheme}
        onNavigateHome={handleNavigateHome}
        onOpenContactDialog={handleOpenContactDialog}
        onFocusContactName={handleFocusContactName}
        onMenuOpenChange={setIsMobileMenuOpen}
      />

      {/* Main Content */}
      <main
        id="main-content"
        tabIndex={-1}
        inert={isMobileMenuOpen ? true : undefined}
        className="relative z-10 w-full focus:outline-none"
      >
        {isCaseStudyPage && activeProject ? (
          <Suspense fallback={<div className="min-h-[100svh]" />}>
            <ProjectPage
              key={activeProject.slug}
              project={activeProject}
              onBackToProjects={handleBackToProjects}
              onNavigateProject={handleNavigateProject}
            />
          </Suspense>
        ) : isNotFoundPage ? (
          <Suspense fallback={<div className="min-h-[calc(100svh-80px)]" />}>
            <NotFoundPage onBackHome={handleBackToHome} />
          </Suspense>
        ) : (
          <HomePage
            theme={theme}
            onNavigateProject={handleNavigateProject}
            contactNameInputRef={contactNameInputRef}
          />
        )}
      </main>

      {/* Footer (shown on every page except /preview-image) */}
      <Footer inert={isMobileMenuOpen ? true : undefined} />

      {/* Contact Dialog (mounted before CustomPointer so showModal() runs before reparenting) */}
      <ContactDialog
        dialogRef={dialogRef}
        isOpen={isContactDialogOpen}
        onClose={handleCloseContactDialog}
        returnFocusRef={contactReturnFocusRef}
      />

      {/* Page Wipe (lives above the router, below CustomPointer) */}
      <PageWipe wipeRef={wipeRef} />

      {/* Custom Mouse Pointer (fine-pointer devices only) */}
      <CustomPointer
        theme={theme}
        isDialogOpen={isContactDialogOpen}
        dialogRef={dialogRef}
      />
    </div>
  );
}
