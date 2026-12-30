import { SITE_CONTENT } from '../content/siteContent';
import { HOME_PATH } from '../lib/routes';
import { Button } from '../components/Button';

interface NotFoundPageProps {
  onBackHome: () => void;
}

export function NotFoundPage({ onBackHome }: NotFoundPageProps) {
  const { headlinePrefix, headlineAccent, message, ctaLabel } =
    SITE_CONTENT.notFound;

  return (
    <section className="relative flex min-h-[calc(100svh-var(--header-height))] w-full items-center justify-center overflow-hidden pb-16 pt-[calc(var(--header-height)+40px)]">
      <div className="ambient-glow-layer" aria-hidden="true">
        <div className="glow-orb glow-orb-blue" />
      </div>

      <div className="page-container relative z-10 flex flex-col items-center text-center">
        <h1 className="hero-headline m-0">
          {headlinePrefix}
          <span className="text-headline-gradient">{headlineAccent}</span>
        </h1>

        <p className="m-0 mt-5 max-w-[520px] text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[18px]">
          {message}
        </p>

        <div className="mt-8">
          <Button
            as="a"
            variant="primary"
            href={HOME_PATH}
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
              onBackHome();
            }}
            className="hero-btn-primary inline-flex shrink-0 items-center justify-center whitespace-nowrap px-7 no-underline"
          >
            {ctaLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}
