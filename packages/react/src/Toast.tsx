import Close from '@mui/icons-material/Close';
import { Box, Collapse, IconButton, Portal, useMediaQuery } from '@mui/material';
import type { SorbetColor, SorbetSize, SorbetVariant } from '@sorbet-ui/core';
import { sizing, typography } from '@sorbet-ui/tokens';
import * as React from 'react';
import { Alert } from './Alert';
import { Button } from './Button';

export type ToastPosition =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface ToastOptions {
  /** Reuse an id to replace a toast that is already on screen */
  id?: string;
  /** Second line under the message */
  description?: React.ReactNode;
  /** Visual style variant */
  variant?: SorbetVariant;
  /** Color. toast.success, .error, .warning and .info set it for you. */
  color?: SorbetColor;
  /** Size of the toast */
  size?: SorbetSize;
  /** Replaces the icon; false hides it */
  icon?: React.ReactNode;
  /** One button. The toast closes after it is pressed. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds on screen. Infinity keeps it until closed, the default when there is an action. */
  duration?: number;
  /** Edge and corner, instead of the Toaster's */
  position?: ToastPosition;
  /** Called when the toast closes, for any reason */
  onClose?: () => void;
}

export interface ToasterProps {
  /** Edge and corner where toasts appear */
  position?: ToastPosition;
  /** Milliseconds a toast stays on screen */
  duration?: number;
  /** Most toasts on screen at once. Others wait for their turn. */
  limit?: number;
  /** Visual style of the toasts */
  variant?: SorbetVariant;
  /** Size of the toasts */
  size?: SorbetSize;
  /** Accessible name of the area that holds the toasts */
  label?: string;
  /** Accessible name of the close buttons */
  closeLabel?: string;
}

interface ToastRecord extends ToastOptions {
  id: string;
  message: React.ReactNode;
  loading?: boolean;
  open: boolean;
}

// The store lives outside React, so toast() works in event handlers, effects and plain modules.
const NONE: ToastRecord[] = [];
let toasts = NONE;
let toasters: string[] = [];
let count = 0;
const listeners = new Set<() => void>();
const onScreen = new Set<string>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const setToasts = (next: ToastRecord[]) => {
  toasts = next;
  listeners.forEach((listener) => listener());
};
const remove = (id: string) => setToasts(toasts.filter((t) => t.id !== id));

function show(message: React.ReactNode, options: ToastOptions & { loading?: boolean } = {}) {
  const id = options.id ?? `toast-${++count}`;
  // On a server the store would be shared between visitors.
  if (typeof window === 'undefined') return id;
  const record: ToastRecord = { ...options, id, message, open: true };
  const known = toasts.some((t) => t.id === id);
  setToasts(known ? toasts.map((t) => (t.id === id ? record : t)) : [...toasts, record]);
  return id;
}

/** Closes one toast, or all of them when called without an id. */
function dismiss(id?: string) {
  const closing = toasts.filter((t) => t.open && (id === undefined || t.id === id));
  setToasts(
    toasts
      // A toast that is still waiting for its turn has nothing to animate out.
      .filter((t) => !closing.includes(t) || onScreen.has(t.id))
      .map((t) => (closing.includes(t) ? { ...t, open: false } : t))
  );
  closing.forEach((t) => t.onClose?.());
}

const withColor = (color: SorbetColor) => (message: React.ReactNode, options?: ToastOptions) =>
  show(message, { color, ...options });

export interface ToastPromiseMessages<T> {
  /** While the promise is pending */
  loading: React.ReactNode;
  /** When it resolves */
  success: React.ReactNode | ((value: T) => React.ReactNode);
  /** When it rejects */
  error: React.ReactNode | ((reason: unknown) => React.ReactNode);
}

/** Shows a toast and returns its id. Render one Toaster in your app. */
export const toast = Object.assign(
  (message: React.ReactNode, options?: ToastOptions) => show(message, options),
  {
    success: withColor('success'),
    error: withColor('danger'),
    warning: withColor('warning'),
    info: withColor('info'),
    /** Stays, with a spinner, until you replace it by id or dismiss it */
    loading: (message: React.ReactNode, options?: ToastOptions) =>
      show(message, { duration: Infinity, ...options, loading: true }),
    /** One toast that follows a promise. Returns the same promise. */
    promise: <T,>(
      promise: Promise<T>,
      messages: ToastPromiseMessages<T>,
      options?: ToastOptions
    ) => {
      const id = show(messages.loading, { ...options, duration: Infinity, loading: true });
      const settle = (color: SorbetColor, message: React.ReactNode) =>
        show(message, { ...options, color, id });
      promise.then(
        (value) =>
          settle(
            'success',
            typeof messages.success === 'function' ? messages.success(value) : messages.success
          ),
        (reason: unknown) =>
          settle(
            'danger',
            typeof messages.error === 'function' ? messages.error(reason) : messages.error
          )
      );
      return promise;
    },
    dismiss,
  }
);

function ToastItem({
  record,
  paused,
  instant,
  duration: fallback,
  variant,
  size,
  closeLabel,
}: {
  record: ToastRecord;
  paused: boolean;
  instant: boolean;
} & Required<Pick<ToasterProps, 'duration' | 'variant' | 'size' | 'closeLabel'>>) {
  const { id, open, action, color = 'neutral', icon, loading } = record;
  // People need time to reach a button (WCAG 2.2.1), so a toast with one waits.
  const duration = record.duration ?? (action ? Infinity : fallback);

  React.useEffect(() => {
    onScreen.add(id);
    return () => void onScreen.delete(id);
  }, [id]);

  React.useEffect(() => {
    if (!open || paused || !Number.isFinite(duration)) return undefined;
    const timer = setTimeout(() => dismiss(id), duration);
    return () => clearTimeout(timer);
    // `record` changes when the toast is replaced, which restarts its time.
  }, [record, id, open, paused, duration]);

  return (
    <Collapse
      in={open}
      appear
      timeout={instant ? 0 : { enter: 240, exit: 160 }}
      onExited={() => remove(id)}
    >
      <Box
        sx={{
          my: 0.5,
          borderRadius: sizing.radius.lg,
          bgcolor: 'background.paper',
          backgroundImage: 'none',
          boxShadow: sizing.shadows.lg,
          pointerEvents: 'auto',
          '& .MuiAlert-root': { borderRadius: 'inherit', alignItems: 'center' },
          '& .MuiAlert-message': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
          '& .MuiAlert-action': { alignItems: 'center', gap: 0.5, pl: 1 },
        }}
      >
        <Alert
          variant={record.variant ?? variant}
          size={record.size ?? size}
          color={color}
          loading={loading}
          {...(icon !== undefined && { icon })}
          // The area around the toasts is a polite live region; only errors interrupt.
          role={color === 'danger' ? 'alert' : 'group'}
          action={
            <>
              {action && (
                <Button
                  size="sm"
                  variant="outlined"
                  color="neutral"
                  onClick={() => {
                    action.onClick();
                    dismiss(id);
                  }}
                  sx={{ color: 'inherit', borderColor: 'currentColor' }}
                >
                  {action.label}
                </Button>
              )}
              <IconButton
                size="small"
                color="inherit"
                aria-label={closeLabel}
                onClick={() => dismiss(id)}
              >
                <Close sx={{ fontSize: 18 }} />
              </IconButton>
            </>
          }
        >
          <Box sx={{ fontWeight: typography.fontWeight.medium }}>{record.message}</Box>
          {record.description && <Box sx={{ fontSize: '0.9em' }}>{record.description}</Box>}
        </Alert>
      </Box>
    </Collapse>
  );
}

/** Shows the toasts made with toast(). Render it once, near the root of your app. */
export function Toaster({
  position = 'bottom-right',
  duration = 5000,
  limit = 3,
  variant = 'soft',
  size = 'sm',
  label = 'Notifications',
  closeLabel = 'Close',
}: ToasterProps) {
  const id = React.useId();
  const list = React.useSyncExternalStore(
    subscribe,
    () => toasts,
    () => NONE
  );
  // With several Toasters on a page only the first one shows toasts, so none appear twice.
  const first = React.useSyncExternalStore(
    subscribe,
    () => toasters[0] === id,
    () => false
  );
  const instant = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [held, setHeld] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);

  React.useEffect(() => {
    toasters = [...toasters, id];
    setToasts(toasts);
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      toasters = toasters.filter((known) => known !== id);
      setToasts(toasts);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [id]);

  const visible = list.slice(0, limit);
  // The hovered toast can close under the pointer, which fires no leave event.
  if (held && visible.length === 0) setHeld(false);
  if (!first) return null;

  const groups = new Map<ToastPosition, ToastRecord[]>();
  for (const record of visible) {
    const at = record.position ?? position;
    groups.set(at, [...(groups.get(at) ?? []), record]);
  }

  return (
    <Portal>
      <section aria-label={label} aria-live="polite">
        {[...groups].map(([at, records]) => {
          const [vertical, horizontal] = at.split('-');
          return (
            <Box
              key={at}
              data-position={at}
              onMouseEnter={() => setHeld(true)}
              onMouseLeave={() => setHeld(false)}
              onFocus={() => setHeld(true)}
              onBlur={() => setHeld(false)}
              sx={{
                position: 'fixed',
                zIndex: 'snackbar',
                [vertical]: `calc(12px + env(safe-area-inset-${vertical}, 0px))`,
                // Full width on phones, a column at the chosen side on larger screens.
                left: 16,
                right: 16,
                pointerEvents: 'none',
                '@media (min-width: 600px)': {
                  width: 380,
                  left:
                    horizontal === 'right'
                      ? 'auto'
                      : horizontal === 'left'
                        ? 24
                        : 'calc(50% - 190px)',
                  right: horizontal === 'right' ? 24 : 'auto',
                },
              }}
            >
              {records.map((record) => (
                <ToastItem
                  key={record.id}
                  record={record}
                  paused={held || hidden}
                  instant={instant}
                  duration={duration}
                  variant={variant}
                  size={size}
                  closeLabel={closeLabel}
                />
              ))}
            </Box>
          );
        })}
      </section>
    </Portal>
  );
}
