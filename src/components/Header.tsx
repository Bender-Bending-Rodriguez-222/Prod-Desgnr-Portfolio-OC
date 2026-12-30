import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE_CONTENT, type SectionId } from '../content/siteContent';
import type { Theme } from '../hooks/useTheme';
import { scrollToSection } from '../lib/scroll';
import { Button } from './Button';
import { MobileMenu } from './MobileMenu';
import { ThemeToggle } from './ThemeToggle';
import { Wordmark } from './Wordmark';

interface HeaderProps {
  theme: Theme;
  isHomePage: boolean;
  isCaseStudyPage: boolean;
  onToggleTheme: () => void;
  onNavigateHome: (sectionId: SectionId) => void;
  onOpenContactDialog: (returnFocusEl: HTMLElement | null) => void;
  onFocusContactName?: () => void;
  onMenuOpenChange?: (isOpen: boolean) => void;
}

const MOBILE_MENU_ID = 'mobile-navigation-menu';

export function Header({
  theme,
  isHomePage,
  isCaseStudyPage,
  onToggleTheme,
  onNavigateHome,
  onOpenContactDialog,
  onFocusContactName,
  onMenuOpenChange,
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('top');
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const contactButtonRef = useRef<HTMLButtonElement>(null);
  const skipReturnFocusRef = useRef(false);

  useEffect(() => {
    onMenuOpenChange?.(isMobileMenuOpen);
  }, [isMobileMenuOpen, onMenuOpenChange]);

  useEffect(() => {
    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 24);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  useEffect(() => {
    if (!isHomePage) {
      return;
    }

    const sectionIds: SectionId[] = ['top', 'projects', 'about', 'contact'];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const visibleHeights = new Map<SectionId, number>();

    const pickActiveSection = () => {
      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 40
      ) {
        setActiveSection('contact');
        return;
      }

      let bestId: SectionId = 'top';
      let bestHeight = -1;

      for (const id of sectionIds) {
        const height = visibleHeights.get(id) ?? 0;
        if (height > bestHeight) {
          bestHeight = height;
          bestId = id;
        }
      }

      if (bestHeight > 0) {
        setActiveSection(bestId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          visibleHeights.set(
            id,
            entry.isIntersecting ? entry.intersectionRect.height : 0,
          );
        }
        pickActiveSection();
      },
      {
        rootMargin: '-80px 0px -15% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      },
    );

    sections.forEach((section) => observer.observe(section));
    window.addEventListener('scroll', pickActiveSection, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', pickActiveSection);
    };
  }, [isHomePage]);

  const handleNavigateSection = useCallback(
    (sectionId: SectionId) => {
      onNavigateHome(sectionId);
      setActiveSection(sectionId);
    },
    [onNavigateHome],
  );

  const handleOpenContact = useCallback(
    (source: 'desktop' | 'mobile' = 'desktop') => {
      if (isHomePage) {
        scrollToSection(SITE_CONTENT.navigation.cta.targetSectionId);
        setActiveSection('contact');
        if (
          onFocusContactName &&
          typeof window !== 'undefined' &&
          window.matchMedia('(hover: hover) and (pointer: fine)').matches
        ) {
          onFocusContactName();
        }
        return;
      }

      const returnEl =
        source === 'mobile' ? menuButtonRef.current : contactButtonRef.current;
      onOpenContactDialog(returnEl);
    },
    [isHomePage, onFocusContactName, onOpenContactDialog],
  );

  const handleCloseMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  return (
    <>
      <header
        className={`site-header ${isMobileMenuOpen ? 'is-menu-open' : ''}`}
      >
        <div className="page-container flex h-full items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          {/* Left: Wordmark */}
          <div className="pointer-events-auto flex items-center justify-self-start">
            <Wordmark
              isScrolled={!isMobileMenuOpen && isScrolled}
              onClick={(event) => {
                if (
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey ||
                  event.button !== 0
                ) {
                  return;
                }
                event.preventDefault();
                if (isMobileMenuOpen) {
                  skipReturnFocusRef.current = true;
                  setIsMobileMenuOpen(false);
                }
                handleNavigateSection('top');
              }}
            />
          </div>

          {/* Exact Center: Glassmorphic Pill Navigation (desktop >= 1024px) */}
          <nav
            aria-label={SITE_CONTENT.navigation.ariaLabel}
            className="glass-control nav-pill pointer-events-auto hidden h-11 items-center gap-14 justify-self-center px-8 lg:flex"
          >
            {SITE_CONTENT.navigation.items.map((item) => {
              const isActive = isHomePage
                ? !item.external && item.sectionId === activeSection
                : isCaseStudyPage && !item.external && item.sectionId === 'projects';

              if (item.external) {
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-link type-menu inline-flex shrink-0 items-center gap-[7px] whitespace-nowrap no-underline"
                  >
                    <span>{item.label}</span>
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 11 11"
                      fill="none"
                      className="shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 10 9.6 1.4M2.4 1h7.6v7.6"
                        stroke="currentColor"
                        strokeWidth="1.875"
                      />
                    </svg>
                    <span className="sr-only">{SITE_CONTENT.externalLinkHint}</span>
                  </a>
                );
              }

              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    if (
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey ||
                      event.button !== 0
                    ) {
                      return;
                    }
                    event.preventDefault();
                    if (item.sectionId) {
                      handleNavigateSection(item.sectionId);
                    }
                  }}
                  className={`nav-link type-menu shrink-0 whitespace-nowrap no-underline ${
                    isActive ? 'is-active' : ''
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Theme Toggle + CTA (desktop) / Menu Button (mobile) */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-3 justify-self-end lg:gap-5">
            <div
              className={`flex shrink-0 items-center ${
                isMobileMenuOpen
                  ? 'invisible pointer-events-none lg:visible lg:pointer-events-auto'
                  : ''
              }`}
            >
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </div>

            <Button
              ref={contactButtonRef}
              variant="cta"
              actionDelayMs={isHomePage ? 0 : 160}
              onClick={() => handleOpenContact('desktop')}
              className="cta-primary type-button hidden shrink-0 cursor-pointer items-center justify-center whitespace-nowrap px-6 lg:inline-flex"
            >
              {SITE_CONTENT.navigation.cta.label}
            </Button>

            <Button
              ref={menuButtonRef}
              variant="toggle"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={
                isMobileMenuOpen
                  ? SITE_CONTENT.navigation.closeMenuLabel
                  : SITE_CONTENT.navigation.openMenuLabel
              }
              aria-expanded={isMobileMenuOpen}
              aria-controls={MOBILE_MENU_ID}
              className="glass-control mobile-menu-toggle inline-flex shrink-0 cursor-pointer items-center justify-center lg:hidden"
            >
              <span
                className={`hamburger-icon ${isMobileMenuOpen ? 'is-open' : ''}`}
                aria-hidden="true"
              >
                <span className="hamburger-bar hamburger-bar-top" />
                <span className="hamburger-bar hamburger-bar-mid" />
                <span className="hamburger-bar hamburger-bar-bot" />
              </span>
            </Button>
          </div>
        </div>
      </header>

      <MobileMenu
        id={MOBILE_MENU_ID}
        isOpen={isMobileMenuOpen}
        isHomePage={isHomePage}
        isCaseStudyPage={isCaseStudyPage}
        activeSection={activeSection}
        onClose={handleCloseMobileMenu}
        onNavigateSection={handleNavigateSection}
        onOpenContact={handleOpenContact}
        returnFocusRef={menuButtonRef}
        skipReturnFocusRef={skipReturnFocusRef}
      />
    </>
  );
}
