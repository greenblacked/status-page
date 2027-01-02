/** How long the page must be still, with no finger on it or observed scroll, before it counts as at rest. */
export const SETTLE_MS = 150;

/**
 * A finger that has been down this long without a single touch event is taken to have lifted: a browser that
 * lost the `touchend` (a call, the app switcher) must not leave the board frozen for good.
 */
export const TOUCH_EXPIRES_MS = 5_000;

/** How often a deferred update looks again while a finger is still down. */
export const TOUCH_POLL_MS = 50;

export type MotionTracker = {
  /** A touch event arrived, with the number of fingers still on the screen after it. */
  touched: (fingers: number) => void;
  /** A scroll event arrived, with the current vertical position. */
  scrolled: (scrollY: number) => void;
  /** Check the vertical position even when a scroll event did not arrive. */
  sampleScroll: (scrollY: number) => void;
  /** Record the vertical position without affecting a touch or the settle timer. */
  seedScroll: (scrollY: number) => void;
  /** Forget previous motion and the vertical position. */
  reset: () => void;
  /** Whether a finger is down or the page scrolled within `SETTLE_MS`. */
  moving: () => boolean;
  /** How long until the page is at rest if nothing else happens: 0 when it is. */
  restsIn: () => number;
};

/**
 * What a reader is doing to the page, as far as a board update must care: scrolling it, or holding a finger on
 * it. A finger counts from the touch to the lift, scroll events and all (a finger that pauses mid-drag sends none),
 * and a scroll for `SETTLE_MS` after its last event or observed position change. Position changes also cover a
 * flick's glide when iOS delays scroll events. `now` is the clock; the page passes performance.now.
 */
export function createMotionTracker(now: () => number): MotionTracker {
  let fingers = 0;
  let lastTouch = Number.NEGATIVE_INFINITY;
  let lastScroll = Number.NEGATIVE_INFINITY;
  let lastScrollY: number | undefined;
  const scrolled = (scrollY: number) => {
    lastScrollY = scrollY;
    lastScroll = now();
  };
  const touching = () => {
    if (fingers > 0 && now() - lastTouch > TOUCH_EXPIRES_MS) fingers = 0;
    return fingers > 0;
  };
  return {
    touched: (count) => {
      fingers = Math.max(0, count);
      lastTouch = now();
    },
    scrolled,
    sampleScroll: (scrollY) => {
      if (lastScrollY !== undefined && lastScrollY !== scrollY) scrolled(scrollY);
      else lastScrollY = scrollY;
    },
    seedScroll: (scrollY) => {
      lastScrollY = scrollY;
    },
    reset: () => {
      fingers = 0;
      lastScroll = Number.NEGATIVE_INFINITY;
      lastScrollY = undefined;
    },
    moving: () => touching() || now() - lastScroll < SETTLE_MS,
    restsIn: () => (touching() ? TOUCH_POLL_MS : Math.max(0, SETTLE_MS - (now() - lastScroll))),
  };
}
