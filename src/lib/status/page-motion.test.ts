import { describe, expect, it } from "vitest";
import { createMotionTracker, SETTLE_MS, TOUCH_EXPIRES_MS, TOUCH_POLL_MS } from "./page-motion";

function tracker() {
  let at = 1_000_000;
  const motion = createMotionTracker(() => at);
  const advance = (ms: number) => {
    at += ms;
  };
  return { motion, advance };
}

describe("createMotionTracker", () => {
  it("is at rest before anything happens", () => {
    const { motion } = tracker();
    expect(motion.moving()).toBe(false);
    expect(motion.restsIn()).toBe(0);
  });

  it("counts a scroll as motion for SETTLE_MS after its last event, and not a moment more", () => {
    const { motion, advance } = tracker();
    motion.scrolled(10);
    expect(motion.moving()).toBe(true);
    expect(motion.restsIn()).toBe(SETTLE_MS);
    advance(SETTLE_MS - 1);
    expect(motion.moving()).toBe(true);
    expect(motion.restsIn()).toBe(1);
    // Another event starts the wait over.
    motion.scrolled(20);
    advance(SETTLE_MS - 1);
    expect(motion.moving()).toBe(true);
    advance(1);
    expect(motion.moving()).toBe(false);
    expect(motion.restsIn()).toBe(0);
  });

  it("keeps a pending update waiting through a glide without scroll events", () => {
    const { motion, advance } = tracker();
    motion.scrolled(100);
    advance(SETTLE_MS);
    motion.sampleScroll(101.5);
    expect(motion.moving()).toBe(true);
    expect(motion.restsIn()).toBe(SETTLE_MS);
    advance(SETTLE_MS);
    motion.sampleScroll(102.5);
    expect(motion.moving()).toBe(true);
    advance(SETTLE_MS);
    motion.sampleScroll(102.5);
    expect(motion.moving()).toBe(false);
    expect(motion.restsIn()).toBe(0);
  });

  it("counts a newly sampled position, but not the position already recorded by a scroll event", () => {
    const { motion, advance } = tracker();
    motion.seedScroll(100);
    motion.sampleScroll(110);
    expect(motion.moving()).toBe(true);
    motion.scrolled(120);
    advance(SETTLE_MS);
    motion.sampleScroll(120);
    expect(motion.moving()).toBe(false);
  });

  it("counts a finger as motion while it is down, scroll events or none, and for SETTLE_MS after the lift", () => {
    const { motion, advance } = tracker();
    motion.seedScroll(100);
    motion.touched(1);
    advance(2_000);
    motion.sampleScroll(100);
    expect(motion.moving()).toBe(true);
    expect(motion.restsIn()).toBe(TOUCH_POLL_MS);
    // The lift: no finger left on the screen. Without a scroll the page is at rest at once; a drag's last scroll
    // event is what keeps it moving a moment longer.
    motion.scrolled(110);
    motion.touched(0);
    expect(motion.moving()).toBe(true);
    advance(SETTLE_MS);
    expect(motion.moving()).toBe(false);
  });

  it("reseeds the position without treating a visibility change as a scroll or lifting a finger", () => {
    const { motion } = tracker();
    motion.seedScroll(100);
    motion.touched(1);
    motion.seedScroll(200);
    motion.sampleScroll(200);
    expect(motion.restsIn()).toBe(TOUCH_POLL_MS);
    motion.touched(0);
    expect(motion.restsIn()).toBe(0);
  });

  it("keeps counting while a second finger is down after the first lifts", () => {
    const { motion } = tracker();
    motion.touched(2);
    motion.touched(1);
    expect(motion.moving()).toBe(true);
    motion.touched(0);
    expect(motion.moving()).toBe(false);
  });

  it("takes a finger that has sent nothing for TOUCH_EXPIRES_MS to have lifted", () => {
    const { motion, advance } = tracker();
    motion.touched(1);
    advance(TOUCH_EXPIRES_MS);
    expect(motion.moving()).toBe(true);
    advance(1);
    expect(motion.moving()).toBe(false);
    expect(motion.restsIn()).toBe(0);
  });

  it("forgets everything on reset", () => {
    const { motion } = tracker();
    motion.touched(1);
    motion.scrolled(10);
    motion.reset();
    motion.sampleScroll(20);
    expect(motion.moving()).toBe(false);
  });
});
