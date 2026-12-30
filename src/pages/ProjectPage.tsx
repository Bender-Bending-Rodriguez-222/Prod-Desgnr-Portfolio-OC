import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import {
  SHOW_PROJECT_FACTS,
  SITE_CONTENT,
  VISIBLE_PROJECTS,
  type ProjectImageFrame,
  type ProjectItem,
} from '../content/siteContent';
import { useRevealOnce } from '../hooks/useRevealOnce';
import { CASE_STUDY_PREFIX } from '../lib/routes';
import { ProjectIllustration } from '../components/ProjectIllustration';

interface CaseStudySectionProps {
  title: string;
  children: ReactNode;
}

function CaseStudySection({ title, children }: CaseStudySectionProps) {
  const { ref, isVisible } = useRevealOnce<HTMLElement>();

  return (
    <section
      ref={ref}
      className={`section-reveal mt-20 w-full lg:mt-[120px] ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="case-study-grid">
        <h2 className="m-0 text-[28px] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--color-heading)] lg:text-[34px]">
          {title}
        </h2>
        <div className="flex w-full flex-col gap-8">{children}</div>
      </div>
    </section>
  );
}

function ImageFrame({ image }: { image: ProjectImageFrame }) {
  return (
    <figure className="m-0 w-full">
      <div className="case-study-image-frame">
        {image.src ? (
          <img
            src={image.src}
            alt={image.alt}
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageIcon className="h-8 w-8" strokeWidth={1.5} aria-hidden="true" />
        )}
      </div>
      <figcaption className="m-0 mt-3 text-[14px] leading-[1.4] text-[var(--color-nav-inactive)]">
        {image.caption}
      </figcaption>
    </figure>
  );
}

interface ProjectPageProps {
  project: ProjectItem;
  onBackToProjects: () => void;
  onNavigateProject: (slug: string) => void;
}

export function ProjectPage({
  project,
  onBackToProjects,
  onNavigateProject,
}: ProjectPageProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { caseStudy } = project;
  const { backLinkLabel, placeholderTag, nextProjectLabel, sectionTitles } =
    SITE_CONTENT.caseStudy;

  useEffect(() => {
    window.requestAnimationFrame(() => {
      titleRef.current?.focus({ preventScroll: true });
    });
  }, [project.slug]);

  const currentIndex = VISIBLE_PROJECTS.findIndex(
    (item) => item.slug === project.slug,
  );
  const nextProject =
    VISIBLE_PROJECTS.length > 1
      ? VISIBLE_PROJECTS[(currentIndex + 1) % VISIBLE_PROJECTS.length]
      : null;

  const spaceIndex = project.title.indexOf(' ');
  const firstWord =
    spaceIndex === -1 ? project.title : project.title.slice(0, spaceIndex);
  const restTitle =
    spaceIndex === -1 ? '' : project.title.slice(spaceIndex + 1);

  const coverStyle = {
    '--project-glow': project.glowColor,
  } as CSSProperties;

  return (
    <article className="section-shell w-full pb-[80px] pt-[112px] lg:pb-[120px] lg:pt-[136px]">
      <div className="page-container">
        {/* Back link */}
        <a
          href="/#projects"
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
            onBackToProjects();
          }}
          className="case-study-back-link inline-flex items-center gap-[10px] text-[16px] font-medium leading-none text-[var(--color-heading)] no-underline"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            className="case-study-back-arrow shrink-0"
            aria-hidden="true"
          >
            <path
              d="M20 12H4M11 5l-7 7 7 7"
              stroke="currentColor"
              strokeWidth="3.25"
            />
          </svg>
          <span>{backLinkLabel}</span>
        </a>

        {/* Placeholder tag */}
        {project.isPlaceholder && (
          <div className="mt-8 lg:mt-12">
            <span className="project-placeholder-pill">{placeholderTag}</span>
          </div>
        )}

        {/* Title (only h1 on the page) */}
        <h1
          ref={titleRef}
          tabIndex={-1}
          className={`case-study-title m-0 focus:outline-none ${
            project.isPlaceholder ? 'mt-4' : 'mt-8 lg:mt-12'
          }`}
        >
          {firstWord}
          {restTitle && (
            <>
              {' '}
              <span className="text-headline-gradient case-study-title-accent">
                {restTitle}
              </span>
            </>
          )}
        </h1>

        {/* Summary */}
        <p className="m-0 mt-6 text-[20px] leading-[1.5] text-[var(--color-heading)] lg:text-[24px]">
          {caseStudy.summary}
        </p>

        {/* Facts row (controlled by SHOW_PROJECT_FACTS) */}
        {SHOW_PROJECT_FACTS && (
          <dl className="m-0 mt-12 grid grid-cols-2 gap-9 lg:grid-cols-4">
            {caseStudy.facts.map((fact) => (
              <div
                key={fact.label}
                className="border-t border-[var(--color-border)] pt-4"
              >
                <dt className="m-0 text-[14px] leading-[1.4] text-[var(--color-nav-inactive)]">
                  {fact.label}
                </dt>
                <dd className="m-0 mt-1.5 text-[16px] leading-[1.5] text-[var(--color-heading)]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Cover */}
        <div
          className="case-study-cover mt-14"
          style={coverStyle}
          aria-hidden={caseStudy.coverImage ? undefined : true}
        >
          {caseStudy.coverImage ? (
            <img
              src={caseStudy.coverImage}
              alt={caseStudy.coverImageAlt ?? project.title}
              width={1280}
              height={640}
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="project-card-tilt case-study-cover-drawing">
              <ProjectIllustration id={project.illustration} />
            </div>
          )}
        </div>

        {/* Overview */}
        <CaseStudySection title={sectionTitles.overview}>
          {caseStudy.overview.map((paragraph, index) => (
            <p
              key={index}
              className="m-0 w-full text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[18px]"
            >
              {paragraph}
            </p>
          ))}
        </CaseStudySection>

        {/* Problem */}
        <CaseStudySection title={sectionTitles.problem}>
          {caseStudy.problem.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="m-0 w-full text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[18px]"
            >
              {paragraph}
            </p>
          ))}
          <blockquote className="case-study-key-question">
            {caseStudy.problem.keyQuestion}
          </blockquote>
        </CaseStudySection>

        {/* Process */}
        <CaseStudySection title={sectionTitles.process}>
          <p className="m-0 w-full text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[18px]">
            {caseStudy.process.intro}
          </p>

          <ol className="m-0 grid list-none grid-cols-1 gap-9 p-0 md:grid-cols-3">
            {caseStudy.process.steps.map((step) => (
              <li
                key={step.number}
                className="border-t border-[var(--color-border)] pt-4"
              >
                <span className="block text-[14px] leading-[1.4] text-[var(--color-nav-inactive)]">
                  {step.number}
                </span>
                <h3 className="m-0 mt-2 text-[20px] font-semibold leading-[1.3] text-[var(--color-heading)]">
                  {step.title}
                </h3>
                <p className="m-0 mt-2 text-[16px] leading-[1.6] text-[var(--color-body)]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>

          <ImageFrame image={caseStudy.process.image} />
        </CaseStudySection>

        {/* Solution */}
        <CaseStudySection title={sectionTitles.solution}>
          <p className="m-0 w-full text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[18px]">
            {caseStudy.solution.intro}
          </p>

          <ImageFrame image={caseStudy.solution.images[0]} />

          <div className="grid grid-cols-1 gap-9 sm:grid-cols-2">
            <ImageFrame image={caseStudy.solution.images[1]} />
            <ImageFrame image={caseStudy.solution.images[2]} />
          </div>
        </CaseStudySection>

        {/* Results */}
        <CaseStudySection title={sectionTitles.results}>
          <p className="m-0 w-full text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[18px]">
            {caseStudy.results.intro}
          </p>

          {caseStudy.results.items.length > 0 && (
            <ul className="m-0 grid list-none grid-cols-1 gap-9 p-0 sm:grid-cols-3">
              {caseStudy.results.items.map((item, index) => (
                <li
                  key={index}
                  className="border-t border-[var(--color-border)] pt-4"
                >
                  <div className="text-[48px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--color-heading)]">
                    {item.value}
                  </div>
                  <div className="mt-2 text-[16px] leading-[1.5] text-[var(--color-body)]">
                    {item.label}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CaseStudySection>

        {/* Next project */}
        {nextProject && (
          <div className="mt-20 lg:mt-[120px]">
            <a
              href={`${CASE_STUDY_PREFIX}${nextProject.slug}`}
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
                onNavigateProject(nextProject.slug);
              }}
              className="case-study-next-card"
            >
              <div className="min-w-0">
                <span className="block text-[16px] leading-[1.5] text-[var(--color-body)]">
                  {nextProjectLabel}
                </span>
                <span className="mt-2 block text-[clamp(24px,3vw,40px)] font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--color-heading)]">
                  {nextProject.title}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-8 self-stretch">
                <div className="case-study-next-drawing" aria-hidden="true">
                  <ProjectIllustration id={nextProject.illustration} />
                </div>

                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="case-study-next-arrow"
                  aria-hidden="true"
                >
                  <path
                    d="M4 12h16M13 5l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  />
                </svg>
              </div>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
