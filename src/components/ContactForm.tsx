import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type RefObject,
} from 'react';
import {
  CONTACT_EMAIL,
  FORM_ENDPOINT,
  RECAPTCHA_SITE_KEY,
  SITE_CONTENT,
} from '../content/siteContent';
import { Button } from './Button';

interface FormValues {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type StatusState =
  | { kind: 'idle' }
  | { kind: 'mailto' }
  | { kind: 'success' }
  | { kind: 'failure' }
  | { kind: 'cooldown' };

interface ContactFormProps {
  variant?: 'section' | 'dialog';
  nameInputRef?: RefObject<HTMLInputElement | null>;
  isActive?: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_SUBMIT_MS = 2500;
const SUBMIT_COOLDOWN_MS = 30_000;
const COOLDOWN_STORAGE_KEY = 'oscar-corral-contact-last-sent';
const COOLDOWN_MESSAGE = 'Please wait a moment before sending another message.';

interface Grecaptcha {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

const RECAPTCHA_SCRIPT_ID = 'google-recaptcha-v3-script';
let recaptchaLoadPromise: Promise<Grecaptcha> | null = null;

function loadRecaptcha(siteKey: string): Promise<Grecaptcha> {
  if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
    return Promise.resolve(window.grecaptcha);
  }
  if (recaptchaLoadPromise) {
    return recaptchaLoadPromise;
  }

  recaptchaLoadPromise = new Promise<Grecaptcha>((resolve, reject) => {
    let settled = false;
    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      recaptchaLoadPromise = null;
      reject(new Error(message));
    };

    const timer = window.setTimeout(() => {
      fail('reCAPTCHA timed out.');
    }, 10_000);

    const handleLoad = () => {
      if (settled) return;
      if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
        settled = true;
        window.clearTimeout(timer);
        resolve(window.grecaptcha);
      } else {
        fail('reCAPTCHA failed to initialize.');
      }
    };

    const existing = document.getElementById(
      RECAPTCHA_SCRIPT_ID,
    ) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', handleLoad, { once: true });
      existing.addEventListener(
        'error',
        () => fail('reCAPTCHA failed to load.'),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.id = RECAPTCHA_SCRIPT_ID;
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(
      siteKey,
    )}`;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener(
      'error',
      () => {
        script.remove();
        fail('reCAPTCHA failed to load.');
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return recaptchaLoadPromise;
}

async function getRecaptchaToken(siteKey: string): Promise<string> {
  const grecaptcha = await loadRecaptcha(siteKey);
  return new Promise<string>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('reCAPTCHA verification timed out.'));
    }, 10_000);

    grecaptcha.ready(() => {
      grecaptcha
        .execute(siteKey, { action: 'submit' })
        .then((token) => {
          window.clearTimeout(timer);
          if (!token) {
            reject(new Error('Empty reCAPTCHA token.'));
            return;
          }
          resolve(token);
        })
        .catch((error) => {
          window.clearTimeout(timer);
          reject(error);
        });
    });
  });
}

function readLastSentAt(): number {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeLastSentAt(timestamp: number): void {
  try {
    window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(timestamp));
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

function validateField(
  field: keyof FormValues,
  value: string,
): string | undefined {
  const trimmed = value.trim();
  if (field === 'name') {
    return trimmed.length > 0 ? undefined : SITE_CONTENT.contactForm.errors.name;
  }
  if (field === 'email') {
    return EMAIL_PATTERN.test(trimmed)
      ? undefined
      : SITE_CONTENT.contactForm.errors.email;
  }
  return trimmed.length > 0
    ? undefined
    : SITE_CONTENT.contactForm.errors.message;
}

export function ContactForm({
  variant = 'section',
  nameInputRef,
  isActive = true,
}: ContactFormProps) {
  const idPrefix = useId();
  const nameId = `${idPrefix}-name`;
  const emailId = `${idPrefix}-email`;
  const messageId = `${idPrefix}-message`;
  const honeypotId = `${idPrefix}-website`;
  const nameErrorId = `${idPrefix}-name-error`;
  const emailErrorId = `${idPrefix}-email-error`;
  const messageErrorId = `${idPrefix}-message-error`;
  const nameLimitId = `${idPrefix}-name-limit`;
  const emailLimitId = `${idPrefix}-email-limit`;
  const messageLimitId = `${idPrefix}-message-limit`;

  const localNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const resolvedNameRef = nameInputRef ?? localNameRef;
  const openedAtRef = useRef<number>(Date.now());
  const lastSentAtRef = useRef<number>(0);

  useEffect(() => {
    if (isActive) {
      openedAtRef.current = Date.now();
      const siteKey = RECAPTCHA_SITE_KEY.trim();
      if (siteKey.length > 0 && FORM_ENDPOINT.trim().length > 0) {
        loadRecaptcha(siteKey).catch(() => {
          // Handled on submit so blocked scripts show the standard failure message.
        });
      }
    }
  }, [isActive]);

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    message: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<StatusState>({ kind: 'idle' });

  const { fields, submitLabel, sendingLabel, messages, limits, limitMessages } =
    SITE_CONTENT.contactForm;

  const isNameAtLimit = values.name.length >= limits.name;
  const isEmailAtLimit = values.email.length >= limits.email;
  const isMessageAtLimit = values.message.length >= limits.message;

  const nameDescribedBy =
    [errors.name ? nameErrorId : '', isNameAtLimit ? nameLimitId : '']
      .filter(Boolean)
      .join(' ') || undefined;
  const emailDescribedBy =
    [errors.email ? emailErrorId : '', isEmailAtLimit ? emailLimitId : '']
      .filter(Boolean)
      .join(' ') || undefined;
  const messageDescribedBy =
    [errors.message ? messageErrorId : '', isMessageAtLimit ? messageLimitId : '']
      .filter(Boolean)
      .join(' ') || undefined;

  const updateField = (field: keyof FormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      const nextError = validateField(field, nextValue);
      if (!nextError) {
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy[field];
          return copy;
        });
      }
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSending) {
      return;
    }

    // Silently ignore honeypot submissions.
    if (honeypot.trim().length > 0) {
      return;
    }

    const nextErrors: FormErrors = {};
    const nameErr = validateField('name', values.name);
    const emailErr = validateField('email', values.email);
    const messageErr = validateField('message', values.message);

    if (nameErr) nextErrors.name = nameErr;
    if (emailErr) nextErrors.email = emailErr;
    if (messageErr) nextErrors.message = messageErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus({ kind: 'idle' });
      if (nextErrors.name) {
        resolvedNameRef.current?.focus();
      } else if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.message) {
        messageRef.current?.focus();
      }
      return;
    }

    if (Date.now() - openedAtRef.current < MIN_SUBMIT_MS) {
      return;
    }

    const lastSentAt = Math.max(lastSentAtRef.current, readLastSentAt());
    if (lastSentAt > 0 && Date.now() - lastSentAt < SUBMIT_COOLDOWN_MS) {
      setErrors({});
      setStatus({ kind: 'cooldown' });
      return;
    }

    setErrors({});
    const trimmedName = values.name.trim();
    const trimmedEmail = values.email.trim();
    const trimmedMessage = values.message.trim();

    if (FORM_ENDPOINT.trim().length === 0) {
      const subject = `Message from ${trimmedName}`;
      const body = `${trimmedMessage}\n\n${trimmedName}\n${trimmedEmail}`;
      const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
        subject,
      )}&body=${encodeURIComponent(body)}`;

      const link = document.createElement('a');
      link.href = mailtoHref;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();

      setStatus({ kind: 'mailto' });
      return;
    }

    setIsSending(true);
    setStatus({ kind: 'idle' });

    try {
      const payload: Record<string, string> = {
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
      };

      const siteKey = RECAPTCHA_SITE_KEY.trim();
      if (siteKey.length > 0) {
        payload['g-recaptcha-response'] = await getRecaptchaToken(siteKey);
      }

      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const sentAt = Date.now();
        lastSentAtRef.current = sentAt;
        writeLastSentAt(sentAt);
        setValues({ name: '', email: '', message: '' });
        setStatus({ kind: 'success' });
      } else {
        setStatus({ kind: 'failure' });
      }
    } catch {
      setStatus({ kind: 'failure' });
    } finally {
      setIsSending(false);
    }
  };

  const messageHeightClass =
    variant === 'dialog' ? 'h-[120px]' : 'h-[160px]';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6"
    >
      {/* Hidden honeypot field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={honeypotId}>{fields.honeypot}</label>
        <input
          id={honeypotId}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {/* Name & Email row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="flex flex-col">
          <label
            htmlFor={nameId}
            className="mb-2 text-[14px] font-medium leading-none text-[var(--color-heading)]"
          >
            {fields.name}
          </label>
          <input
            ref={resolvedNameRef}
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={limits.name}
            value={values.name}
            onChange={(event) => updateField('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={nameDescribedBy}
            className={`contact-field h-[50px] ${
              errors.name ? 'has-error' : ''
            }`}
          />
          {errors.name && (
            <p id={nameErrorId} className="contact-error-text">
              {errors.name}
            </p>
          )}
          {isNameAtLimit && (
            <p
              id={nameLimitId}
              role="status"
              aria-live="polite"
              className="contact-error-text"
            >
              {limitMessages.name}
            </p>
          )}
        </div>

        <div className="flex flex-col">
          <label
            htmlFor={emailId}
            className="mb-2 text-[14px] font-medium leading-none text-[var(--color-heading)]"
          >
            {fields.email}
          </label>
          <input
            ref={emailRef}
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={limits.email}
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={emailDescribedBy}
            className={`contact-field h-[50px] ${
              errors.email ? 'has-error' : ''
            }`}
          />
          {errors.email && (
            <p id={emailErrorId} className="contact-error-text">
              {errors.email}
            </p>
          )}
          {isEmailAtLimit && (
            <p
              id={emailLimitId}
              role="status"
              aria-live="polite"
              className="contact-error-text"
            >
              {limitMessages.email}
            </p>
          )}
        </div>
      </div>

      {/* Message field */}
      <div className="flex flex-col">
        <label
          htmlFor={messageId}
          className="mb-2 text-[14px] font-medium leading-none text-[var(--color-heading)]"
        >
          {fields.message}
        </label>
        <textarea
          ref={messageRef}
          id={messageId}
          name="message"
          maxLength={limits.message}
          value={values.message}
          onChange={(event) => updateField('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={messageDescribedBy}
          className={`contact-field resize-y ${messageHeightClass} ${
            errors.message ? 'has-error' : ''
          }`}
        />
        {errors.message && (
          <p id={messageErrorId} className="contact-error-text">
            {errors.message}
          </p>
        )}
        {isMessageAtLimit && (
          <p
            id={messageLimitId}
            role="status"
            aria-live="polite"
            className="contact-error-text"
          >
            {limitMessages.message}
          </p>
        )}
      </div>

      {/* Submit button */}
      <div>
        <Button
          variant="primary"
          type="submit"
          disabled={isSending}
          className="contact-submit-btn inline-flex w-full items-center justify-center whitespace-nowrap px-7 sm:w-auto"
        >
          {isSending ? sendingLabel : submitLabel}
        </Button>

        <div role="status" aria-live="polite">
          {status.kind === 'mailto' && (
            <p className="contact-status-text">
              {messages.mailtoPrefix}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="contact-status-link"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          )}
          {status.kind === 'success' && (
            <p className="contact-status-text">{messages.success}</p>
          )}
          {status.kind === 'failure' && (
            <p className="contact-status-text">
              {messages.failurePrefix}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="contact-status-link"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          )}
          {status.kind === 'cooldown' && (
            <p className="contact-status-text">{COOLDOWN_MESSAGE}</p>
          )}
        </div>
        {RECAPTCHA_SITE_KEY && FORM_ENDPOINT && (
          <p className="contact-recaptcha-note">
            This site is protected by reCAPTCHA and the Google{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-recaptcha-link"
            >
              Privacy Policy
              <span className="sr-only">
                {' '}
                {SITE_CONTENT.externalLinkHint}
              </span>
            </a>{' '}
            and{' '}
            <a
              href="https://policies.google.com/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-recaptcha-link"
            >
              Terms of Service
              <span className="sr-only">
                {' '}
                {SITE_CONTENT.externalLinkHint}
              </span>
            </a>{' '}
            apply.
          </p>
        )}
      </div>
    </form>
  );
}
