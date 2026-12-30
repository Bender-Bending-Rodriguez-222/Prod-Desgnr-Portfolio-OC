import { useEffect, useState } from 'react';

interface FooterProps {
  inert?: boolean;
}

interface SanDiegoClock {
  year: string;
  timeText: string;
  dateTime: string;
}

const SAN_DIEGO_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function getSanDiegoClock(now: Date = new Date()): SanDiegoClock {
  const parts = SAN_DIEGO_FORMATTER.formatToParts(now);
  const year = parts.find((part) => part.type === 'year')?.value ?? '';
  const rawHour = Number(
    parts.find((part) => part.type === 'hour')?.value ?? '0',
  );
  const minute = (
    parts.find((part) => part.type === 'minute')?.value ?? '00'
  ).padStart(2, '0');

  const hour24 = Number.isFinite(rawHour) ? rawHour % 24 : 0;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period = hour24 < 12 ? 'am' : 'pm';

  return {
    year,
    timeText: `${hour12}:${minute}${period}`,
    dateTime: `${String(hour24).padStart(2, '0')}:${minute}`,
  };
}

export function Footer({ inert }: FooterProps) {
  const [clock, setClock] = useState<SanDiegoClock>(() => getSanDiegoClock());

  useEffect(() => {
    let timeoutId: number | null = null;

    const scheduleNextMinute = () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      const nowMs = Date.now();
      const msUntilNextMinute = 60_000 - (nowMs % 60_000);
      timeoutId = window.setTimeout(() => {
        setClock(getSanDiegoClock(new Date()));
        scheduleNextMinute();
      }, msUntilNextMinute);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setClock(getSanDiegoClock(new Date()));
        scheduleNextMinute();
      }
    };

    setClock(getSanDiegoClock(new Date()));
    scheduleNextMinute();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <footer inert={inert} className="site-footer relative z-10">
      <div className="page-container site-footer-inner">
        <p className="site-footer-item">
          © {clock.year} Oscar Corral. All rights reserved.
        </p>
        <p className="site-footer-item">
          San Diego, CA •{' '}
          <time className="site-footer-time" dateTime={clock.dateTime}>
            {clock.timeText}
          </time>
        </p>
      </div>
    </footer>
  );
}
