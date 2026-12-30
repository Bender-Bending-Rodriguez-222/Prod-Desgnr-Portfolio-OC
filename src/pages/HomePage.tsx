import type { RefObject } from 'react';
import { AboutSection } from '../components/AboutSection';
import { ContactSection } from '../components/ContactSection';
import { HeroSection } from '../components/HeroSection';
import { ProjectsSection } from '../components/ProjectsSection';
import type { Theme } from '../hooks/useTheme';

interface HomePageProps {
  theme: Theme;
  onNavigateProject: (slug: string) => void;
  contactNameInputRef?: RefObject<HTMLInputElement | null>;
}

export function HomePage({
  theme,
  onNavigateProject,
  contactNameInputRef,
}: HomePageProps) {
  return (
    <>
      <div className="relative w-full">
        <HeroSection theme={theme} />

        {/* Crimson glow centered directly on the seam between Hero and Selected projects */}
        <div className="hero-projects-seam-glow" aria-hidden="true">
          <div className="glow-orb glow-orb-crimson" />
        </div>

        <ProjectsSection onNavigateProject={onNavigateProject} />
      </div>

      <AboutSection />

      <ContactSection theme={theme} nameInputRef={contactNameInputRef} />
    </>
  );
}
