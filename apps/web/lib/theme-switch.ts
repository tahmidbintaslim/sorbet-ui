// Switch light/dark in one clean step.
//
// MUI components animate color, background and border (about 250ms) while page
// backgrounds change at once, so a plain theme swap shows both themes mixed for a
// moment: dark text fading out on an already-dark page. To avoid that, transitions
// are turned off for the frame the new theme lands in, and the new mode is applied
// synchronously so everything changes in a single paint. Where the browser supports
// View Transitions, the swap is a short crossfade; with reduced motion it is instant.
import { flushSync } from 'react-dom';

const NO_TRANSITIONS = '*,*::before,*::after{transition:none!important}';

// Turn CSS transitions off until the next paint has happened.
export function suppressTransitions() {
  const style = document.createElement('style');
  style.setAttribute('data-theme-switch', '');
  style.textContent = NO_TRANSITIONS;
  document.head.appendChild(style);
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}

export function switchTheme(update: () => void) {
  if (typeof document === 'undefined') return update();

  const style = document.createElement('style');
  style.setAttribute('data-theme-switch', '');
  style.textContent = NO_TRANSITIONS;

  const apply = () => {
    document.head.appendChild(style);
    flushSync(update);
    // Force a style recalc so the new colors are computed with transitions off.
    void window.getComputedStyle(document.body).backgroundColor;
  };
  // Turn transitions back on only after the new theme has painted.
  const restore = () => requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (!reduce && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(apply).finished.finally(restore);
  } else {
    apply();
    restore();
  }
}
