import type { CSSProperties } from 'react';
import {
  SITE_CONTENT,
  VISIBLE_PROJECTS,
  type ProjectItem,
} from '../content/siteContent';
import { useRevealOnce } from '../hooks/useRevealOnce';
import { CASE_STUDY_PREFIX } from '../lib/routes';
import { ProjectIllustration } from './ProjectIllustration';

interface ProjectCardProps {
  project: ProjectItem;
  isAloneInRow: boolean;
  onNavigateProject: (slug: string) => void;
}

function ProjectCard({
  project,
  isAloneInRow,
  onNavigateProject,
}: ProjectCardProps) {
  const { ref, isVisible } = useRevealOnce<HTMLLIElement>();
  const href = `${CASE_STUDY_PREFIX}${project.slug}`;
  const { placeholderLabel, viewCaseStudyLabel } = SITE_CONTENT.projectsSection;

  const visualStyle = {
    '--project-glow': project.glowColor,
  } as CSSProperties;

  return (
    <li
      ref={ref}
      className={`section-reveal h-full ${isVisible ? 'is-visible' : ''} ${
        isAloneInRow ? 'md:col-span-2 md:mx-auto md:w-[calc(50%-1.125rem)]' : ''
      }`}
    >
      <article className="project-card">
        {/* Drawing / Image Area */}
        <div
          className="project-card-visual"
          style={visualStyle}
          aria-hidden={project.image ? undefined : true}
        >
          <div className="project-card-tilt">
            {project.image ? (
              <img
                src={project.image}
                alt={project.imageAlt ?? project.title}
                width={640}
                height={400}
                loading="lazy"
                decoding="async"
                className="block w-full rounded-[16px]"
              />
            ) : (
              <ProjectIllustration id={project.illustration} />
            )}
          </div>
        </div>

        {/* Text Area */}
        <div className="flex flex-1 flex-col px-[22px] pb-[26px] pt-3 md:px-[34px] md:pb-[34px] md:pt-4">
          <h3 className="project-card-title m-0">{project.title}</h3>

          <p className="m-0 mt-3 text-[16px] leading-[1.6] text-[var(--color-body)] lg:text-[18px]">
            {project.summary}
          </p>

          {project.isPlaceholder && (
            <span className="project-placeholder-pill mt-4">
              {placeholderLabel}
            </span>
          )}

          <div className="mt-auto pt-6">
            <a
              href={href}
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
                onNavigateProject(project.slug);
              }}
              className="project-card-link inline-flex items-center gap-[10px] text-[16px] font-medium leading-none text-[var(--color-heading)] no-underline after:absolute after:inset-0 after:content-['']"
            >
              <span>{viewCaseStudyLabel}</span>
              <span className="sr-only">: {project.title}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                className="project-card-arrow shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M4 12h16M13 5l7 7-7 7"
                  stroke="currentColor"
                  strokeWidth="3.25"
                />
              </svg>
            </a>
          </div>
        </div>
      </article>
    </li>
  );
}

interface ProjectsSectionProps {
  onNavigateProject: (slug: string) => void;
}

export function ProjectsSection({ onNavigateProject }: ProjectsSectionProps) {
  const { ref: headingRef, isVisible: headingVisible } =
    useRevealOnce<HTMLHeadingElement>();
  const { headlinePrefix, headlineAccent, listAriaLabel } =
    SITE_CONTENT.projectsSection;

  return (
    <section
      id="projects"
      className="section-shell relative z-10 w-full pb-[100px] pt-[80px] lg:pb-[152px] lg:pt-[120px]"
    >
      <div className="page-container">
        <h2
          ref={headingRef}
          className={`projects-headline section-reveal m-0 mb-8 text-center lg:mb-14 ${
            headingVisible ? 'is-visible' : ''
          }`}
        >
          {headlinePrefix}
          <span className="projects-headline-accent text-headline-gradient">
            {headlineAccent}
          </span>
        </h2>

        <ul
          aria-label={listAriaLabel}
          className="m-0 grid list-none grid-cols-1 gap-[30px] p-0 md:grid-cols-2 md:gap-9"
        >
          {VISIBLE_PROJECTS.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              isAloneInRow={
                VISIBLE_PROJECTS.length % 2 === 1 &&
                index === VISIBLE_PROJECTS.length - 1
              }
              onNavigateProject={onNavigateProject}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
