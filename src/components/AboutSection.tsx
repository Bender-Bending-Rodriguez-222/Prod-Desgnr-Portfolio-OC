import {
  PORTRAIT_ALT,
  PORTRAIT_IMAGE,
  SITE_CONTENT,
} from '../content/siteContent';
import { useRevealOnce } from '../hooks/useRevealOnce';

export function AboutSection() {
  const { ref: headingRef, isVisible: headingVisible } =
    useRevealOnce<HTMLHeadingElement>();
  const { ref: portraitRef, isVisible: portraitVisible } =
    useRevealOnce<HTMLDivElement>();
  const { ref: textRef, isVisible: textVisible } =
    useRevealOnce<HTMLDivElement>();

  const {
    headlinePrefix,
    headlineAccent,
    story,
    skillsTitle,
    skills,
    toolsTitle,
    tools,
    portraitPlaceholderLabel,
  } = SITE_CONTENT.aboutSection;

  const hasPhoto = PORTRAIT_IMAGE.trim().length > 0;

  return (
    <section
      id="about"
      className="section-shell relative z-0 w-full pb-[100px] pt-[20px] lg:pb-[152px] lg:pt-[40px]"
    >
      <div className="about-section-glow" aria-hidden="true" />

      <div className="page-container relative z-10">
        <h2
          ref={headingRef}
          className={`projects-headline section-reveal m-0 mb-8 text-center lg:mb-14 ${
            headingVisible ? 'is-visible' : ''
          }`}
        >
          {headlinePrefix}
          {headlineAccent}
        </h2>

        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[9fr_23fr] md:gap-10 lg:gap-[72px]">
          {/* Portrait Column */}
          <div
            ref={portraitRef}
            className={`section-reveal ${portraitVisible ? 'is-visible' : ''}`}
          >
            <div className="about-portrait-frame mx-auto aspect-square w-3/4 md:mx-0 md:aspect-[4/5] md:w-full">
              {hasPhoto ? (
                <img
                  src={PORTRAIT_IMAGE}
                  alt={PORTRAIT_ALT}
                  width={538}
                  height={673}
                  loading="lazy"
                  decoding="async"
                  className="block h-full w-full object-cover object-top"
                />
              ) : (
                <>
                  <div className="about-portrait-glow" aria-hidden="true" />
                  <svg
                    viewBox="0 0 400 500"
                    preserveAspectRatio="xMidYMax slice"
                    aria-hidden="true"
                    focusable="false"
                    className="relative z-10 block h-full w-full"
                  >
                    <defs>
                      <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
                        <stop style={{ stopColor: 'var(--color-accent-cyan)' }} />
                        <stop offset=".5" style={{ stopColor: 'var(--color-accent-blue)' }} />
                        <stop offset="1" style={{ stopColor: 'var(--color-accent-crimson)' }} />
                      </linearGradient>
                    </defs>
                    <g fill="var(--ip)" stroke="url(#pg)" strokeWidth="2">
                      <path d="M52 502c0-104 62-164 148-164s148 60 148 164z" />
                      <circle cx="200" cy="216" r="80" />
                    </g>
                  </svg>
                  <span className="about-portrait-tag">
                    {portraitPlaceholderLabel}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Text Column */}
          <div
            ref={textRef}
            className={`section-reveal ${textVisible ? 'is-visible' : ''}`}
          >
            <p className="m-0 text-[20px] leading-[1.5] text-[var(--color-heading)] lg:text-[24px]">
              {story[0]}
            </p>
            <p className="m-0 mt-5 text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[20px]">
              {story[1]}
            </p>
            <p className="m-0 mt-5 text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[20px]">
              {story[2]}
            </p>

            <h3 className="m-0 mb-4 mt-8 text-[18px] font-semibold leading-snug text-[var(--color-heading)] md:mt-10">
              {skillsTitle}
            </h3>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {skills.map((skill) => (
                <li key={skill} className="about-skill-chip">
                  {skill}
                </li>
              ))}
            </ul>

            <h3 className="m-0 mb-4 mt-8 text-[18px] font-semibold leading-snug text-[var(--color-heading)] md:mt-10">
              {toolsTitle}
            </h3>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {tools.map((tool) => (
                <li key={tool} className="about-tool-chip">
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
