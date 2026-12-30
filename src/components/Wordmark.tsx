import type { MouseEvent } from 'react';
import { SITE_CONTENT } from '../content/siteContent';

interface WordmarkProps {
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  isScrolled?: boolean;
  className?: string;
}

export function Wordmark({
  onClick,
  isScrolled = false,
  className = '',
}: WordmarkProps) {
  const { firstLine, secondLine, href, ariaLabel } = SITE_CONTENT.wordmark;

  return (
    <a
      href={href}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`wordmark-link flex min-h-[44px] shrink-0 flex-col justify-center whitespace-nowrap rounded-sm no-underline ${
        isScrolled ? 'is-scrolled' : ''
      } ${className}`}
    >
      <span className="wordmark-text block">
        <span className="block">{firstLine}</span>
        <span className="block">
          {secondLine}
          <span className="wordmark-square" aria-hidden="true" />
        </span>
      </span>
    </a>
  );
}
