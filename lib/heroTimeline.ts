/**
 * The hero's opening, as ONE timing table (seconds from first paint).
 *
 * CSS animations read these through custom properties that Hero.tsx sets on the
 * section, and the canvas/SVG animations (stars, beam) read them directly, so every
 * part of the opening runs on the same clock with the same rhythm.
 */
export const HERO_INTRO = {
  /** Twilight veil lifts: the sky deepens into night */
  skyStart: 0,
  skyDuration: 1.4,
  /** Stars ignite from the horizon upward */
  starsStart: 0.1,
  starsDuration: 1.2,
  /** Hills settle up into place */
  landStart: 0.2,
  landDuration: 1.1,
  /** Beam fades in, sweeps the sky, then settles */
  beamStart: 0.7,
  beamFadeIn: 0.35,
  beamSweep: 1.0,
  beamSettle: 0.7,
  /** Text, on one shared stagger */
  eyebrow: 0.85,
  title: 0.95,
  place: 1.2,
  tagline: 1.35,
  cta: 1.5,
  cue: 2.4,
} as const;

/** CSS custom properties for the section's inline style (e.g. --hd-t-title: 0.95s) */
export function heroIntroCssVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(HERO_INTRO)) {
    const name = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    vars[`--hd-t-${name}`] = `${value}s`;
  }
  return vars;
}

/**
 * Seconds since the page first painted — the moment CSS animations started.
 * Lets script-driven parts join the timeline in step even if they mount late
 * (a late mount simply joins mid-sequence or shows the finished state).
 */
export function secondsSinceFirstPaint(): number {
  const paint =
    performance.getEntriesByName("first-contentful-paint")[0] ??
    performance.getEntriesByName("first-paint")[0];
  const origin = paint ? paint.startTime : 0;
  return Math.max(0, (performance.now() - origin) / 1000);
}
