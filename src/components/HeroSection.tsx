import { SITE_CONTENT } from '../content/siteContent';
import type { Theme } from '../hooks/useTheme';
import { scrollToSection } from '../lib/scroll';
import { Button } from './Button';
import { ParticleField } from './ParticleField';

interface HeroSectionProps {
  theme: Theme;
}

export function HeroSection({ theme }: HeroSectionProps) {
  const { hero } = SITE_CONTENT;

  return (
    <section
      id="top"
      className="section-shell relative flex min-h-[max(100svh,720px)] w-full flex-col justify-center overflow-hidden pb-12 pt-[var(--header-height)]"
    >
      {/* Hero-scoped top-right blue glow */}
      <div className="ambient-glow-layer" aria-hidden="true">
        <div className="glow-orb glow-orb-blue" />
      </div>

      {/* Interactive Particle Galaxy */}
      <ParticleField theme={theme} />

      <div className="page-container relative z-10">
        <div className="hero-text-column flex flex-col items-start text-left">
          <h1 className="m-0">
            <span
              className="hero-enter hero-greeting block"
              style={{ animationDelay: '0ms' }}
            >
              {hero.greeting}
            </span>
            <span
              className="hero-enter hero-headline mt-3 block"
              style={{ animationDelay: '80ms' }}
            >
              <span className="block whitespace-nowrap">
                {hero.headlineLine1}
              </span>
              <span className="hero-headline-line2 text-headline-gradient inline-block w-fit whitespace-nowrap">
                {hero.headlineLine2}
              </span>
            </span>
          </h1>

          <p
            className="hero-enter hero-intro m-0 mt-6 text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[18px]"
            style={{ animationDelay: '160ms' }}
          >
            {hero.introLine1}
            <br />
            {hero.introLine2}
          </p>

          <div
            className="hero-enter mt-8"
            style={{ animationDelay: '240ms' }}
          >
            <Button
              as="a"
              variant="primary"
              href={hero.primaryCta.href}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(hero.primaryCta.targetSectionId);
              }}
              className="hero-btn-primary inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap px-7 no-underline"
            >
              <span>{hero.primaryCta.label}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                className="hero-down-arrow shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M12 4v16M5 13l7 7 7-7"
                  stroke="currentColor"
                  strokeWidth="3.25"
                />
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
