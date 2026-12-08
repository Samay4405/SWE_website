"use client";

import { useEffect, useRef } from "react";

/* Photos shown in the trail, looped in this order. Add or swap paths here. */
const TRAIL_IMAGES = [
  "/images/hero/trail/trail-1.jpg",
  "/images/hero/trail/trail-2.jpg",
  "/images/hero/trail/trail-3.jpg",
];

/* At least 20 elements, in whole loops so the photo order never skips on wrap */
const POOL = Array.from(
  { length: Math.ceil(20 / TRAIL_IMAGES.length) * TRAIL_IMAGES.length },
  (_, i) => TRAIL_IMAGES[i % TRAIL_IMAGES.length],
);

const SPAWN_DISTANCE = 50; // px of mouse travel between photos
const MOVE_MS = 900;
const EXIT_MS = 1100;
const CLEAR_MS = 160; // fade-out when the cursor reaches a button
const CIRC_OUT = "cubic-bezier(0, 0.55, 0.45, 1)";

/**
 * Cursor image trail, active only while the cursor is over the parent section.
 * Scrolling under a still cursor draws the trail too.
 */
export function HeroImageTrail() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const area = layer?.parentElement;
    if (!layer || !area) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(layer.querySelectorAll("img"));
    let index = 0;
    let zIndex = 0;
    let last: { x: number; y: number } | null = null;
    let lag = { x: 0, y: 0 };
    let paused = false;
    let pointer: { x: number; y: number } | null = null;

    // Fade out whatever is on screen, from wherever it currently is
    const clear = () => {
      for (const img of items) {
        if (img.getAnimations().length === 0) continue;
        const { opacity, transform } = getComputedStyle(img);
        img.getAnimations().forEach((a) => a.cancel());
        img.animate([{ opacity, transform }, { opacity: 0, transform }], { duration: CLEAR_MS });
      }
    };

    const update = (target: EventTarget | null) => {
      if (!pointer || !(target instanceof Element) || !area.contains(target)) {
        last = null;
        return;
      }

      // No trail over the buttons, so they stay clear to read and click
      if (target.closest("a, button")) {
        if (!paused) clear();
        paused = true;
        last = null;
        return;
      }
      paused = false;

      const rect = layer.getBoundingClientRect();
      const x = pointer.x - rect.left;
      const y = pointer.y - rect.top;

      if (!last) {
        last = { x, y };
        lag = { x, y };
        return;
      }

      // Trails behind the cursor, so each photo glides in towards it
      lag = { x: lag.x + (x - lag.x) * 0.1, y: lag.y + (y - lag.y) * 0.1 };

      if (Math.hypot(x - last.x, y - last.y) <= SPAWN_DISTANCE) return;
      last = { x, y };

      const img = items[index];
      index = (index + 1) % items.length;

      if (items.every((el) => el.getAnimations().length === 0)) zIndex = 0;
      img.style.zIndex = String(++zIndex);
      img.getAnimations().forEach((a) => a.cancel());

      const at = (px: number, py: number, scale: number) =>
        `translate(${px - img.offsetWidth / 2}px, ${py - img.offsetHeight / 2}px) scale(${scale})`;
      const total = MOVE_MS + EXIT_MS;

      img.animate(
        [
          { transform: at(lag.x, lag.y, 1), opacity: 0.75, easing: CIRC_OUT },
          { transform: at(x, y, 1), opacity: 1, offset: MOVE_MS / total, easing: "ease-in-out" },
          { transform: at(x, y, 0.1), opacity: 0 },
        ],
        { duration: total },
      );
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer = { x: e.clientX, y: e.clientY };
      update(e.target);
    };

    // The cursor hasn't moved, but the page has moved underneath it
    const onScroll = () => {
      if (pointer) update(document.elementFromPoint(pointer.x, pointer.y));
    };

    const onLeaveWindow = () => {
      pointer = null;
      last = null;
    };

    const root = document.documentElement;
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("pointerleave", onLeaveWindow);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointerleave", onLeaveWindow);
    };
  }, []);

  return (
    <div ref={layerRef} className="hero-net__trail" aria-hidden="true">
      {POOL.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- pre-sized decorative thumbnails
        <img key={i} src={src} alt="" draggable={false} />
      ))}
    </div>
  );
}
