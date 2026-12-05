// Turns pointer input on remote buttons into presses, and never mistakes a
// scroll for a press.
//
// Mouse: a press fires as the button goes down (a mouse can't scroll by
// dragging), and repeating buttons repeat while it is held.
//
// Touch and pen: nothing fires on touch-down. A press only fires when all of
// these hold for the whole touch:
//   - the touch didn't land while the page was still moving (a flick's
//     glide), because that touch is only stopping the scroll;
//   - the finger stayed within SLOP px of where it landed;
//   - nothing the button sits in scrolled, and the button is still where it
//     was on screen (for browsers that scroll without telling the button);
//   - the browser didn't take the touch over (pointercancel).
// Then a tap fires on lift. Only repeating buttons (volume, arrows, channel,
// seek and the like) act on a still hold; the rest only ever fire on lift, so
// resting a finger on them before a scroll can't press them.
import type { ButtonView } from "./api";

/** A finger that moves further than this (px) is scrolling, not pressing. */
export const SLOP = 8;
/** A still touch held this long on a repeating button starts repeating. */
export const HOLD_DELAY = 1000;
/** A touch this soon after anything scrolled only stops the scroll. */
export const SCROLL_QUIET = 350;

/** Commands that repeat while held. Everything else fires once, on lift. */
export const REPEATING = new Set([
  "volume_up",
  "volume_down",
  "up",
  "down",
  "left",
  "right",
  "channel_up",
  "channel_down",
  "rewind",
  "fast_forward",
  "bass_up",
  "bass_down",
  "speed_up",
  "speed_down",
  "focus_in",
  "focus_out",
  "keystone_up",
  "keystone_down",
]);

export function repeats(b: ButtonView): boolean {
  return !b.action_id && !!b.command && REPEATING.has(b.command);
}

interface Touch {
  button: ButtonView;
  el: HTMLElement;
  pointerId: number;
  x: number;
  y: number;
  /** Where the button was on screen when the touch landed. */
  left: number;
  top: number;
  fired: boolean;
  holdTimer?: number;
}

export interface PressCallbacks {
  /** Run a button. `held` means keep repeating until stop(). */
  fire(button: ButtonView, el: HTMLElement, held: boolean, fromTouch: boolean): void;
  /** The press ended: stop any repeat and clear the pressed look. */
  stop(el: HTMLElement): void;
}

export class PressTracker {
  private current?: Touch;
  private lastScroll = -Infinity;
  private watched: EventTarget[] = [];

  constructor(
    private readonly host: HTMLElement,
    private readonly cb: PressCallbacks,
  ) {}

  /** Watch for scrolling in everything around the host (call when connected). */
  attach(): void {
    const seen = new Set(this.watched);
    const targets: EventTarget[] = [window, document];
    for (let n: Node | null = this.host; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) {
      if (n instanceof Element) targets.push(n);
    }
    for (const t of targets) {
      if (seen.has(t)) continue;
      t.addEventListener("scroll", this.onScroll, { passive: true, capture: true });
      this.watched.push(t);
    }
  }

  detach(): void {
    for (const t of this.watched) t.removeEventListener("scroll", this.onScroll, { capture: true });
    this.watched = [];
    this.end();
  }

  private readonly onScroll = (): void => {
    this.lastScroll = performance.now();
    this.end();
  };

  down(button: ButtonView, ev: PointerEvent): void {
    if (ev.button !== 0) return;
    this.end();
    const el = ev.currentTarget as HTMLElement;
    if (ev.pointerType === "mouse") {
      const rect = el.getBoundingClientRect();
      this.current = { button, el, pointerId: ev.pointerId, x: ev.clientX, y: ev.clientY, left: rect.left, top: rect.top, fired: true };
      this.cb.fire(button, el, repeats(button), false);
      return;
    }
    // The card may have moved into a new scroller since it connected.
    this.attach();
    if (performance.now() - this.lastScroll < SCROLL_QUIET) return;
    const rect = el.getBoundingClientRect();
    const t: Touch = { button, el, pointerId: ev.pointerId, x: ev.clientX, y: ev.clientY, left: rect.left, top: rect.top, fired: false };
    this.current = t;
    if (repeats(button)) {
      t.holdTimer = window.setTimeout(() => {
        if (this.current !== t) return;
        if (this.shifted(t)) return this.end();
        t.fired = true;
        this.cb.fire(button, el, true, true);
      }, HOLD_DELAY);
    }
  }

  move(ev: PointerEvent): void {
    const t = this.current;
    if (!t || t.pointerId !== ev.pointerId || ev.pointerType === "mouse") return;
    if (Math.hypot(ev.clientX - t.x, ev.clientY - t.y) > SLOP) this.end();
  }

  up(ev: PointerEvent): void {
    const t = this.current;
    if (!t || t.pointerId !== ev.pointerId) return;
    if (!t.fired && ev.pointerType !== "mouse" && !this.shifted(t) && Math.hypot(ev.clientX - t.x, ev.clientY - t.y) <= SLOP) {
      this.cb.fire(t.button, t.el, false, true);
    }
    this.end();
  }

  cancel(ev: PointerEvent): void {
    if (this.current?.pointerId === ev.pointerId) this.end();
  }

  /** Drop the current press, if any. */
  end(): void {
    const t = this.current;
    this.current = undefined;
    if (!t) return;
    window.clearTimeout(t.holdTimer);
    if (t.fired) this.cb.stop(t.el);
  }

  /** The button moved on screen since the touch landed, so something scrolled. */
  private shifted(t: Touch): boolean {
    const rect = t.el.getBoundingClientRect();
    return Math.hypot(rect.left - t.left, rect.top - t.top) > SLOP / 2;
  }
}
