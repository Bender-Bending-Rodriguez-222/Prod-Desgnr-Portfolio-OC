import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { prefersReducedMotion } from '../lib/scroll';

export type ButtonVariant = 'cta' | 'primary' | 'toggle' | 'icon' | 'icon-x';

interface BaseProps {
  variant: ButtonVariant;
  actionDelayMs?: number;
  className?: string;
  children: ReactNode;
}

type ButtonAsButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    as?: 'button';
  };

type ButtonAsAnchorProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & {
    as: 'a';
    href: string;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsAnchorProps;

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  cta: 'btn-fx btn-fx-cta',
  primary: 'btn-fx btn-fx-primary',
  toggle: 'btn-fx btn-fx-toggle',
  icon: 'btn-fx btn-fx-icon',
  'icon-x': 'btn-fx btn-fx-icon btn-fx-icon-x',
};

function triggerPressAndRipple(element: HTMLElement): void {
  if (prefersReducedMotion()) {
    return;
  }

  // Restart press scale animation cleanly even on rapid clicks/taps.
  element.classList.remove('is-btn-pressing');
  void element.offsetWidth;
  element.classList.add('is-btn-pressing');

  const cleanupPress = () => {
    element.classList.remove('is-btn-pressing');
  };
  const pressTimer = window.setTimeout(cleanupPress, 360);
  element.addEventListener(
    'animationend',
    (event) => {
      if (event.target === element && event.animationName === 'btn-fx-press') {
        window.clearTimeout(pressTimer);
        cleanupPress();
      }
    },
    { once: true },
  );

  // Spawn an outer ripple ring around the button's outline without blocking clicks.
  const ripple = document.createElement('span');
  ripple.className = 'btn-fx-ripple';
  ripple.setAttribute('aria-hidden', 'true');
  element.appendChild(ripple);

  const removeRipple = () => {
    ripple.remove();
  };
  const rippleTimer = window.setTimeout(removeRipple, 520);
  ripple.addEventListener(
    'animationend',
    () => {
      window.clearTimeout(rippleTimer);
      removeRipple();
    },
    { once: true },
  );
}

const ButtonInner = forwardRef<HTMLElement, ButtonProps>(function ButtonInner(
  props,
  forwardedRef,
) {
  const { variant, actionDelayMs = 0, className = '', children } = props;
  const delayedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (delayedTimerRef.current !== null) {
        window.clearTimeout(delayedTimerRef.current);
      }
    };
  }, []);

  const assignRef = useCallback(
    (node: HTMLElement | null) => {
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        (forwardedRef as { current: HTMLElement | null }).current = node;
      }
    },
    [forwardedRef],
  );

  const runWithOptionalDelay = useCallback(
    (callback: () => void) => {
      if (actionDelayMs > 0 && !prefersReducedMotion()) {
        if (delayedTimerRef.current !== null) {
          window.clearTimeout(delayedTimerRef.current);
        }
        delayedTimerRef.current = window.setTimeout(() => {
          delayedTimerRef.current = null;
          callback();
        }, actionDelayMs);
        return;
      }
      callback();
    },
    [actionDelayMs],
  );

  const combinedClassName = `${VARIANT_CLASS[variant]} ${className}`.trim();

  if (props.as === 'a') {
    const {
      as: _as,
      variant: _variant,
      actionDelayMs: _delay,
      className: _className,
      children: _children,
      onPointerDown,
      onKeyDown,
      onClick,
      ...rest
    } = props;

    return (
      <a
        {...rest}
        ref={assignRef}
        className={combinedClassName}
        onPointerDown={(event: ReactPointerEvent<HTMLAnchorElement>) => {
          if (event.button === 0 || event.pointerType === 'touch') {
            triggerPressAndRipple(event.currentTarget);
          }
          onPointerDown?.(event);
        }}
        onKeyDown={(event: ReactKeyboardEvent<HTMLAnchorElement>) => {
          if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) {
            triggerPressAndRipple(event.currentTarget);
          }
          onKeyDown?.(event);
        }}
        onClick={(event: ReactMouseEvent<HTMLAnchorElement>) => {
          if (!onClick) {
            return;
          }
          if (actionDelayMs > 0 && !prefersReducedMotion()) {
            event.preventDefault();
            runWithOptionalDelay(() => onClick(event));
            return;
          }
          onClick(event);
        }}
      >
        {children}
      </a>
    );
  }

  const {
    as: _as,
    variant: _variant,
    actionDelayMs: _delay,
    className: _className,
    children: _children,
    onPointerDown,
    onKeyDown,
    onClick,
    type = 'button',
    disabled,
    ...rest
  } = props;

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      ref={assignRef}
      className={combinedClassName}
      onPointerDown={(event: ReactPointerEvent<HTMLButtonElement>) => {
        if (!disabled && (event.button === 0 || event.pointerType === 'touch')) {
          triggerPressAndRipple(event.currentTarget);
        }
        onPointerDown?.(event);
      }}
      onKeyDown={(event: ReactKeyboardEvent<HTMLButtonElement>) => {
        if (
          !disabled &&
          !event.repeat &&
          (event.key === 'Enter' || event.key === ' ')
        ) {
          triggerPressAndRipple(event.currentTarget);
        }
        onKeyDown?.(event);
      }}
      onClick={(event: ReactMouseEvent<HTMLButtonElement>) => {
        if (disabled || !onClick) {
          return;
        }
        if (actionDelayMs > 0 && !prefersReducedMotion()) {
          runWithOptionalDelay(() => onClick(event));
          return;
        }
        onClick(event);
      }}
    >
      {children}
    </button>
  );
});

export const Button = ButtonInner as {
  (props: ButtonAsAnchorProps & { ref?: Ref<HTMLAnchorElement> }): ReactNode;
  (props: ButtonAsButtonProps & { ref?: Ref<HTMLButtonElement> }): ReactNode;
};
