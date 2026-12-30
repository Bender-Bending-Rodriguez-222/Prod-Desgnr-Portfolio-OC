import { Moon, Sun } from 'lucide-react';
import { SITE_CONTENT } from '../content/siteContent';
import type { Theme } from '../hooks/useTheme';
import { Button } from './Button';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <Button
      variant="toggle"
      role="switch"
      aria-checked={isDark}
      aria-label={SITE_CONTENT.themeToggle.switchLabel}
      onClick={onToggle}
      className="glass-control theme-switch shrink-0"
    >
      <span className="theme-switch-thumb" aria-hidden="true" />
      <Sun
        className={`theme-switch-icon theme-switch-icon-sun ${
          !isDark ? 'is-selected' : ''
        }`}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <Moon
        className={`theme-switch-icon theme-switch-icon-moon ${
          isDark ? 'is-selected' : ''
        }`}
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </Button>
  );
}
