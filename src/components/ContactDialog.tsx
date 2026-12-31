import { useEffect, useId, type RefObject } from 'react';
import { SITE_CONTENT } from '../content/siteContent';
import { Button } from './Button';
import { ContactForm } from './ContactForm';

interface ContactDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
}

export function ContactDialog({
  dialogRef,
  isOpen,
  onClose,
  returnFocusRef,
}: ContactDialogProps) {
  const titleId = useId();
  const { headlinePrefix, headlineAccent, subtext, closeDialogLabel } =
    SITE_CONTENT.contactForm;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (!isOpen) {
      if (dialog.open) {
        dialog.close();
      }
      return;
    }

    // Lock page scroll without sideways scrollbar shift.
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPaddingRight = document.body.style.paddingRight;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    const viewport = window.visualViewport;
    const syncViewportSize = () => {
      if (!viewport) {
        return;
      }
      const isCompactMobile = window.innerWidth <= 639;
      if (isCompactMobile) {
        dialog.style.height = `${Math.round(viewport.height)}px`;
        dialog.style.maxHeight = `${Math.round(viewport.height)}px`;
      } else {
        dialog.style.height = '';
        dialog.style.maxHeight = `${Math.max(200, Math.round(viewport.height - 24))}px`;
      }
    };

    if (viewport) {
      syncViewportSize();
      viewport.addEventListener('resize', syncViewportSize);
    }

    return () => {
      if (viewport) {
        viewport.removeEventListener('resize', syncViewportSize);
      }
      dialog.style.height = '';
      dialog.style.maxHeight = '';
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevBodyPaddingRight;
    };
  }, [dialogRef, isOpen]);

  const handleClose = () => {
    onClose();
    window.requestAnimationFrame(() => {
      returnFocusRef.current?.focus();
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      className="contact-native-dialog"
    >
      <Button
        variant="icon-x"
        actionDelayMs={160}
        onClick={() => dialogRef.current?.close()}
        aria-label={closeDialogLabel}
        className="contact-dialog-close"
      >
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 5l14 14M19 5L5 19"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </Button>

      <h2
        id={titleId}
        className="m-0 pr-12 text-[34px] font-semibold leading-[1.12] tracking-[-0.02em] text-[var(--color-heading)]"
      >
        {headlinePrefix}
        <span className="text-headline-gradient">{headlineAccent}</span>
      </h2>

      <p className="m-0 mb-8 mt-3 text-[16px] leading-[1.6] text-[var(--color-body)]">
        {subtext}
      </p>

      <ContactForm variant="dialog" isActive={isOpen} />
    </dialog>
  );
}
