import type { RefObject } from 'react';
import { SITE_CONTENT } from '../content/siteContent';
import { useRevealOnce } from '../hooks/useRevealOnce';
import type { Theme } from '../hooks/useTheme';
import { ContactForm } from './ContactForm';
import { NebulaBackground } from './NebulaBackground';

interface ContactSectionProps {
  theme: Theme;
  nameInputRef?: RefObject<HTMLInputElement | null>;
}

export function ContactSection({ theme, nameInputRef }: ContactSectionProps) {
  const { ref: headingRef, isVisible: headingVisible } =
    useRevealOnce<HTMLHeadingElement>();
  const { ref: subtextRef, isVisible: subtextVisible } =
    useRevealOnce<HTMLParagraphElement>();
  const { ref: cardRef, isVisible: cardVisible } =
    useRevealOnce<HTMLDivElement>();

  const { sectionHeadlinePrefix, sectionHeadlineAccent, subtext } =
    SITE_CONTENT.contactForm;

  return (
    <section
      id="contact"
      className="section-shell relative z-0 w-full pb-[80px] pt-[20px] lg:pb-[120px] lg:pt-[40px]"
    >
      <div className="page-container relative z-10">
        <h2
          ref={headingRef}
          className={`projects-headline section-reveal relative z-10 m-0 text-center ${
            headingVisible ? 'is-visible' : ''
          }`}
        >
          {sectionHeadlinePrefix}
          {sectionHeadlineAccent}
        </h2>

        <p
          ref={subtextRef}
          className={`section-reveal relative z-10 m-0 mb-[26px] mt-3 text-center text-[16px] leading-[1.6] text-[var(--color-body)] lg:mb-[45px] lg:mt-4 lg:text-[18px] ${
            subtextVisible ? 'is-visible' : ''
          }`}
        >
          {subtext}
        </p>

        <div className="relative mx-auto w-full max-w-[760px]">
          <NebulaBackground theme={theme} />

          <div
            ref={cardRef}
            className={`section-reveal ${cardVisible ? 'is-visible' : ''}`}
          >
            <div className="contact-card contact-card-glass px-5 py-6 sm:p-10">
              <ContactForm variant="section" nameInputRef={nameInputRef} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
