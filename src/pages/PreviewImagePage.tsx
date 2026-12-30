import { SITE_CONTENT } from '../content/siteContent';

export function PreviewImagePage() {
  const { wordmark, hero } = SITE_CONTENT;

  return (
    <div className="preview-image-page flex min-h-screen w-full items-center justify-center overflow-auto bg-[var(--color-bg)]">
      <div
        className="preview-image-canvas relative flex h-[630px] w-[1200px] shrink-0 flex-col justify-between overflow-hidden p-[80px]"
        data-theme="dark"
      >
        <div className="preview-glow-blue" aria-hidden="true" />
        <div className="preview-glow-crimson" aria-hidden="true" />

        <div className="relative z-10">
          <span className="wordmark-text preview-wordmark block">
            <span className="block">{wordmark.firstLine}</span>
            <span className="block">
              {wordmark.secondLine}
              <span className="wordmark-square" aria-hidden="true" />
            </span>
          </span>
        </div>

        <div className="relative z-10 flex flex-col items-start text-left">
          <h1 className="preview-headline m-0">
            <span className="block whitespace-nowrap">
              {hero.headlineLine1}
            </span>
            <span className="hero-headline-line2 text-headline-gradient inline-block w-fit whitespace-nowrap">
              {hero.headlineLine2}
            </span>
          </h1>
        </div>
      </div>
    </div>
  );
}
