import { useEffect, useRef } from 'react';
import { SITE_CONTENT, type SectionId } from '../content/siteContent';
import { Button } from './Button';

interface MobileMenuProps {
  id: string;
  isOpen: boolean;
  isHomePage: boolean;
  isCaseStudyPage: boolean;
  activeSection: SectionId;
  onClose: () => void;
  onNavigateSection: (sectionId: SectionId) => void;
  onOpenContact: (source?: 'desktop' | 'mobile') => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
  skipReturnFocusRef: React.MutableRefObject<boolean>;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function MobileMenu({
  id,
  isOpen,
  isHomePage,
  isCaseStudyPage,
  activeSection,
  onClose,
  onNavigateSection,
  onOpenContact,
  returnFocusRef,
  skipReturnFocusRef,
}: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        if (skipReturnFocusRef.current) {
          skipReturnFocusRef.current = false;
        } else {
          returnFocusRef.current?.focus();
        }
      }
      return;
    }

    wasOpenRef.current = true;

    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) {
        return;
      }

      const panelFocusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      const focusable = returnFocusRef.current
        ? [returnFocusRef.current, ...panelFocusable]
        : panelFocusable;

      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!current || current === first || !focusable.includes(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!current || current === last || !focusable.includes(current)) {
        event.preventDefault();
        first.focus();
      }
    };

    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        skipReturnFocusRef.current = true;
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    mediaQuery.addEventListener('change', handleMediaChange);

    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, [isOpen, onClose, returnFocusRef, skipReturnFocusRef]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={SITE_CONTENT.navigation.mobileDialogLabel}
      className="mobile-menu-panel fixed inset-0 z-50 lg:hidden"
    >
      <div className="mobile-menu-scroll">
        <div className="mobile-menu-inner">
          <div className="mobile-menu-layout">
            {/* Navigation Links */}
            <nav
              aria-label={SITE_CONTENT.navigation.ariaLabel}
              className="mobile-menu-nav"
            >
              {SITE_CONTENT.navigation.items.map((item) => {
                const isActive = isHomePage
                  ? !item.external && item.sectionId === activeSection
                  : isCaseStudyPage && !item.external && item.sectionId === 'projects';

                if (item.external) {
                  return (
                    <div key={item.id}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={onClose}
                        className="nav-mobile-link mobile-menu-link-item font-semibold leading-tight tracking-[-0.02em] no-underline"
                      >
                        <span>{item.label}</span>
                        <svg
                          viewBox="0 0 11 11"
                          className="h-[0.72em] w-[0.72em] shrink-0"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M1 10 9.6 1.4M2.4 1h7.6v7.6"
                            stroke="currentColor"
                            strokeWidth="1.875"
                          />
                        </svg>
                        <span className="sr-only">
                          {SITE_CONTENT.externalLinkHint}
                        </span>
                      </a>
                    </div>
                  );
                }

                return (
                  <div key={item.id}>
                    <a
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
                        onClose();
                        if (item.sectionId) {
                          onNavigateSection(item.sectionId);
                        }
                      }}
                      className={`nav-mobile-link mobile-menu-link-item font-semibold leading-tight tracking-[-0.02em] no-underline ${
                        isActive ? 'is-active' : ''
                      }`}
                    >
                      {item.label}
                    </a>
                  </div>
                );
              })}
            </nav>

            {/* Primary Action (text only, no arrow) */}
            <div className="mobile-menu-cta-wrap">
              <Button
                variant="cta"
                actionDelayMs={isHomePage ? 0 : 160}
                onClick={() => {
                  if (!isHomePage) {
                    skipReturnFocusRef.current = true;
                  }
                  onClose();
                  onOpenContact('mobile');
                }}
                className="cta-primary mobile-menu-cta inline-flex w-full cursor-pointer items-center justify-center whitespace-nowrap"
              >
                {SITE_CONTENT.navigation.cta.label}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
