"use client";

import { useEffect, useRef } from "react";
import { startFrameTask, stopFrameTask } from "@/lib/frameLoop";
import { HERO_INTRO, secondsSinceFirstPaint } from "@/lib/heroTimeline";

interface HeroNightSkyProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

interface Star {
  x: number; // normalized 0..1
  y: number; // normalized 0..0.82
  r: number; // radius in CSS px
  baseAlpha: number;
  layer: 0 | 1 | 2;
  twinkles: boolean;
  twinklePeriod: number;
  twinklePhase: number;
  twinkleDepth: number;
  color: string;
  hasGlint: boolean;
  glintSize: number;
}

interface ConstellationStar {
  x: number;
  y: number;
  mag: number;
  tint?: string;
  glint?: boolean;
}

interface ConstellationDef {
  id: string;
  stars: ConstellationStar[];
  edges: [number, number][];
}

const Y_MIN = 0.008;
const Y_MAX = 0.81;
const Y_SPAN = Y_MAX - Y_MIN;

/** Deterministic PRNG for organic, reproducible sky generation */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function wrapRange(v: number, min: number, span: number): number {
  const m = (((v - min) % span) + span) % span;
  return min + m;
}

/**
 * Five recognizable real-sky constellations — every constellation drifts continuously
 * at its own slight slow velocity and wraps seamlessly across the sky.
 */
const CONSTELLATIONS: ConstellationDef[] = [
  {
    id: "cassiopeia",
    stars: [
      { x: 0.085, y: 0.145, mag: 1.05 },
      { x: 0.125, y: 0.195, mag: 1.25, tint: "#fff4df" },
      { x: 0.162, y: 0.165, mag: 1.15 },
      { x: 0.201, y: 0.212, mag: 1.0 },
      { x: 0.236, y: 0.152, mag: 1.1 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    id: "ursa-major",
    stars: [
      { x: 0.305, y: 0.155, mag: 1.05 },
      { x: 0.348, y: 0.132, mag: 1.15 },
      { x: 0.382, y: 0.139, mag: 1.25, glint: true },
      { x: 0.415, y: 0.156, mag: 0.95 },
      { x: 0.422, y: 0.204, mag: 1.05 },
      { x: 0.474, y: 0.208, mag: 1.1 },
      { x: 0.483, y: 0.152, mag: 1.25, tint: "#ffeacc" },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  {
    id: "cygnus",
    stars: [
      { x: 0.612, y: 0.105, mag: 1.32, glint: true, tint: "#e3eeff" },
      { x: 0.628, y: 0.165, mag: 1.1 },
      { x: 0.648, y: 0.238, mag: 1.0, tint: "#ffe9cc" },
      { x: 0.574, y: 0.184, mag: 0.95 },
      { x: 0.684, y: 0.146, mag: 1.0 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },
  {
    id: "orion",
    stars: [
      { x: 0.805, y: 0.178, mag: 1.38, tint: "#ffdcb8", glint: true },
      { x: 0.878, y: 0.194, mag: 1.12, tint: "#d9e9ff" },
      { x: 0.828, y: 0.268, mag: 1.12, tint: "#dcebff" },
      { x: 0.844, y: 0.263, mag: 1.18, tint: "#e8f2ff" },
      { x: 0.861, y: 0.258, mag: 1.08, tint: "#dcebff" },
      { x: 0.802, y: 0.344, mag: 1.02, tint: "#dcebff" },
      { x: 0.888, y: 0.336, mag: 1.38, tint: "#d6e8ff", glint: true },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
  },
  {
    id: "lyra",
    stars: [
      { x: 0.228, y: 0.295, mag: 1.35, tint: "#dcecff", glint: true },
      { x: 0.252, y: 0.312, mag: 0.88 },
      { x: 0.273, y: 0.341, mag: 0.92 },
      { x: 0.249, y: 0.354, mag: 0.9 },
      { x: 0.236, y: 0.326, mag: 0.88 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
  },
];

const STAR_TINTS = [
  "#ffffff",
  "#ffffff",
  "#ffffff",
  "#e6efff",
  "#d5e5ff",
  "#fff7eb",
  "#ffedd8",
  "#ebe3ff",
];

/**
 * The whole sky (every star and every constellation) drifts as ONE layer at this
 * single pace, so nothing appears to slide past anything else.
 * Screen widths per second: ~3.2px/s at 1440px.
 */
const SKY_DRIFT = -0.0022;
/** Shared pointer-parallax and scroll-lift factors (px), identical for every star */
const SKY_POINTER_X = 6;
const SKY_POINTER_Y = 4;
const SKY_SCROLL = 0.65;

/**
 * Generates an organically distributed, non-overlapping star field using a
 * jittered spatial grid with minimum-distance separation so stars never overlap,
 * never clump, and maintain even coverage across the entire sky forever.
 */
function generateStars(targetCount: number, width: number, height: number): Star[] {
  const rand = mulberry32(20261208);
  const aspect = Math.max(0.5, width / Math.max(1, height * Y_SPAN));

  // Stratified grid dimensions matching screen aspect ratio
  const rows = Math.max(18, Math.round(Math.sqrt(targetCount / aspect)));
  const cols = Math.max(20, Math.round(rows * aspect));

  const cellW = 1 / cols;
  const cellH = Y_SPAN / rows;

  // Spatial occupancy check to guarantee zero overlapping stars (in pixel space)
  const minSepPx = width < 640 ? 6.5 : 7.5;
  const minSepSq = minSepPx * minSepPx;

  // Seed occupied list with initial constellation star positions so background stars stay clear
  const occupied: { px: number; py: number }[] = [];
  for (const c of CONSTELLATIONS) {
    for (const st of c.stars) {
      occupied.push({ px: st.x * width, py: st.y * height });
    }
  }

  // Bucketed spatial hash for O(1) neighbor distance checks
  const hashSize = Math.max(10, Math.ceil(minSepPx * 1.5));
  const buckets = new Map<string, { px: number; py: number }[]>();
  const keyFor = (bx: number, by: number) => `${bx},${by}`;

  const addOccupied = (px: number, py: number) => {
    const bx = Math.floor(px / hashSize);
    const by = Math.floor(py / hashSize);
    const k = keyFor(bx, by);
    const list = buckets.get(k);
    if (list) list.push({ px, py });
    else buckets.set(k, [{ px, py }]);
  };

  for (const pt of occupied) addOccupied(pt.px, pt.py);

  const isTooClose = (px: number, py: number) => {
    const bx = Math.floor(px / hashSize);
    const by = Math.floor(py / hashSize);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const list = buckets.get(keyFor(bx + dx, by + dy));
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const ddx = list[i].px - px;
          const ddy = list[i].py - py;
          if (ddx * ddx + ddy * ddy < minSepSq) return true;
        }
      }
    }
    return false;
  };

  const stars: Star[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // Natural density tapering smoothly near the dawn horizon while keeping full sky populated
      const rowNorm = row / rows;
      const keepProb = rowNorm < 0.62 ? 0.95 : 0.95 - smoothstep(0.62, 1, rowNorm) * 0.45;
      if (rand() > keepProb) continue;

      // Jitter organically inside the cell (leaving subtle margin to avoid edge collisions)
      let x = (col + 0.14 + rand() * 0.72) * cellW;
      let y = Y_MIN + (row + 0.14 + rand() * 0.72) * cellH;
      let px = x * width;
      let py = y * height;

      if (isTooClose(px, py)) {
        // One organic retry inside the cell
        x = (col + 0.1 + rand() * 0.8) * cellW;
        y = Y_MIN + (row + 0.1 + rand() * 0.8) * cellH;
        px = x * width;
        py = y * height;
        if (isTooClose(px, py)) continue;
      }

      addOccupied(px, py);

      const m = rand();
      let r: number;
      let baseAlpha: number;
      let layer: 0 | 1 | 2;
      let hasGlint = false;
      let glintSize = 0;

      if (m < 0.7) {
        layer = 0;
        r = 0.42 + rand() * 0.38;
        baseAlpha = 0.24 + rand() * 0.38;
      } else if (m < 0.93) {
        layer = 1;
        r = 0.82 + rand() * 0.42;
        baseAlpha = 0.48 + rand() * 0.34;
      } else if (m < 0.99) {
        layer = 2;
        r = 1.25 + rand() * 0.44;
        baseAlpha = 0.72 + rand() * 0.24;
      } else {
        layer = 2;
        r = 1.65 + rand() * 0.4;
        baseAlpha = 0.88 + rand() * 0.12;
        hasGlint = y < 0.56;
        glintSize = 6.5 + rand() * 4.8;
      }

      const altitudeFade = 1 - smoothstep(0.48, Y_MAX, y);
      baseAlpha *= 0.22 + 0.78 * altitudeFade;

      const twinkles = rand() < 0.26;

      stars.push({
        x,
        y,
        r,
        baseAlpha,
        layer,
        twinkles,
        twinklePeriod: 9 + rand() * 14,
        twinklePhase: rand() * Math.PI * 2,
        twinkleDepth: 0.12 + rand() * 0.14,
        color: STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)],
        hasGlint,
        glintSize,
      });
    }
  }

  return stars;
}

/* ── Pre-drawn sprites ──
   Glows and glints used to build fresh canvas gradients for every star on every
   frame (~90 allocations per frame). They are now rendered once per tint into
   small offscreen canvases and stamped with drawImage. */
const SPRITE_PX = 64;
const glowSprites = new Map<string, HTMLCanvasElement>();
const glintSprites = new Map<string, HTMLCanvasElement>();

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/** Soft round star glow: tint core fading through a cool haze (same stops as before) */
function getGlowSprite(tint: string) {
  let sprite = glowSprites.get(tint);
  if (!sprite) {
    sprite = makeCanvas(SPRITE_PX, SPRITE_PX);
    const g = sprite.getContext("2d")!;
    const r = SPRITE_PX / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, tint);
    grad.addColorStop(0.35, "rgba(220, 226, 255, 0.26)");
    grad.addColorStop(1, "rgba(220, 226, 255, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, SPRITE_PX, SPRITE_PX);
    glowSprites.set(tint, sprite);
  }
  return sprite;
}

/** Four-point glint (horizontal + slightly taller vertical spike + small halo) */
function getGlintSprite(color: string) {
  let sprite = glintSprites.get(color);
  if (!sprite) {
    const w = SPRITE_PX;
    const h = Math.round(SPRITE_PX * 1.15);
    sprite = makeCanvas(w, h);
    const g = sprite.getContext("2d")!;
    const cx = w / 2;
    const cy = h / 2;
    const size = w / 2;
    // Line width tuned for the typical on-screen glint size (~8–11px)
    g.lineWidth = 0.75 * (size / 9);
    g.globalAlpha = 0.62;
    const hGrad = g.createLinearGradient(0, cy, w, cy);
    hGrad.addColorStop(0, "rgba(255,255,255,0)");
    hGrad.addColorStop(0.5, color);
    hGrad.addColorStop(1, "rgba(255,255,255,0)");
    g.strokeStyle = hGrad;
    g.beginPath();
    g.moveTo(0, cy);
    g.lineTo(w, cy);
    g.stroke();
    const vGrad = g.createLinearGradient(cx, 0, cx, h);
    vGrad.addColorStop(0, "rgba(255,255,255,0)");
    vGrad.addColorStop(0.5, color);
    vGrad.addColorStop(1, "rgba(255,255,255,0)");
    g.strokeStyle = vGrad;
    g.beginPath();
    g.moveTo(cx, 0);
    g.lineTo(cx, h);
    g.stroke();
    g.globalAlpha = 0.32;
    const halo = g.createRadialGradient(cx, cy, 0, cx, cy, size * 0.42);
    halo.addColorStop(0, color);
    halo.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
    g.fill();
    glintSprites.set(color, sprite);
  }
  return sprite;
}

function drawFourPointGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  color: string,
) {
  if (alpha < 0.05) return;
  ctx.globalAlpha = alpha;
  const vSize = size * 1.15;
  ctx.drawImage(getGlintSprite(color), x - size, y - vSize, size * 2, vSize * 2);
}

/* ── Shooting stars ──
   Rare (one every 15–25s, never two at once), short, shallow streaks in the upper sky. */
interface ShootingStar {
  x: number;
  y: number;
  dx: number; // unit direction
  dy: number;
  speed: number; // px / s
  length: number; // tail length, px
  start: number; // seconds (sky clock)
  duration: number; // seconds
}

const SHOOTING_MIN_GAP = 15;
const SHOOTING_MAX_GAP = 25;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function HeroNightSky({ scrollProgressRef }: HeroNightSkyProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let isVisible = true;

    // Phones (and any coarse pointer): redraw the slow drift at 30fps instead of 60
    const lowPower = isCoarsePointer || window.innerWidth < 768;
    const FRAME_BUDGET_MS = lowPower ? 1000 / 30 - 2 : 0;

    // Opening timeline: stars ignite from the horizon upward (lib/heroTimeline.ts)
    const mountClock = performance.now();
    const introOffset = reducedMotion ? Infinity : secondsSinceFirstPaint();
    const introSeconds = () => introOffset + (performance.now() - mountClock) / 1000;

    let shooting: ShootingStar | null = null;
    // First streak well after the opening has settled, then every 15–25s
    let nextShootingAt = 10 + Math.random() * 8;

    const pointer = { x: -1, y: -1, targetX: 0, targetY: 0, curX: 0, curY: 0 };
    const hoverStrength = CONSTELLATIONS.map(() => 0);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      // Phones get a lower resolution cap: tiny stars stay crisp at 1.5x and the
      // canvas has ~44% fewer pixels to clear and fill every frame than at 2x
      dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const targetCount = width < 640 ? 640 : width < 1024 ? 1150 : 1700;
      stars = generateStars(targetCount, width, height);
    };

    const renderFrame = (timeSec: number, dtSec: number) => {
      const p = scrollProgressRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion && !isCoarsePointer) {
        pointer.curX += (pointer.targetX - pointer.curX) * Math.min(1, dtSec * 3.5);
        pointer.curY += (pointer.targetY - pointer.curY) * Math.min(1, dtSec * 3.5);
      }

      const skySpanH = Math.min(height, Math.max(window.innerHeight, 680));
      const scrollLift = reducedMotion ? 0 : -p * 42;
      const isCompact = width < 768;

      // Ignite front: sweeps from just below the horizon (y≈0.9) up past the zenith.
      // A star is lit once the front has passed above it, so the horizon lights first.
      const introT = introSeconds();
      const igniteProgress = Math.min(
        1,
        Math.max(0, (introT - HERO_INTRO.starsStart) / HERO_INTRO.starsDuration),
      );
      const igniting = igniteProgress < 1;
      const igniteFront = 0.9 - easeOutCubic(igniteProgress) * 1.1;
      const ignite = (normY: number) =>
        igniting ? smoothstep(igniteFront, igniteFront + 0.14, normY) : 1;

      // 1. Background stars: all drift together with the shared sky motion (seamless horizontal wrap)
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        const curX = reducedMotion ? s.x : wrapRange(s.x + timeSec * SKY_DRIFT, 0, 1);
        const curY = s.y;

        // Smooth edge feather at top & bottom boundaries so wrapped stars never pop
        const edgeFade =
          smoothstep(Y_MIN, Y_MIN + 0.03, curY) * (1 - smoothstep(Y_MAX - 0.05, Y_MAX, curY));

        const dawnThreshold = 0.88 - p * 0.96;
        const dawnVisibility = smoothstep(curY - 0.16, curY + 0.14, dawnThreshold);
        if (dawnVisibility <= 0.01 || edgeFade <= 0.01) continue;

        let twinkle = 1;
        if (!reducedMotion && s.twinkles) {
          const wave = Math.sin((timeSec * Math.PI * 2) / s.twinklePeriod + s.twinklePhase);
          const pulse = Math.pow(Math.max(0, wave), 4);
          twinkle = 1 - s.twinkleDepth * pulse;
        }

        const alpha = s.baseAlpha * twinkle * dawnVisibility * edgeFade * ignite(curY);
        if (alpha <= 0.015) continue;

        // Same pointer/scroll offset as the constellations: one rigid sky
        const px = curX * width + pointer.curX * SKY_POINTER_X;
        const py = curY * height + scrollLift * SKY_SCROLL + pointer.curY * SKY_POINTER_Y;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.hasGlint && alpha > 0.42) {
          drawFourPointGlint(ctx, px, py, s.glintSize, alpha, s.color);
        }
      }

      // 2. Constellations ride the same sky motion as the background stars
      const constellationFade = Math.max(0, 1 - p * 1.55);
      if (constellationFade > 0.01) {
        CONSTELLATIONS.forEach((constellation, idx) => {
          if (isCompact && (constellation.id === "lyra" || constellation.id === "cygnus")) {
            return;
          }

          // Compute centroid of this constellation so the entire pattern wraps seamlessly together
          let sumX = 0;
          let sumY = 0;
          for (const st of constellation.stars) {
            sumX += st.x;
            sumY += st.y;
          }
          const baseCx = sumX / constellation.stars.length;
          const baseCy = sumY / constellation.stars.length;

          // Wrap horizontally across [-0.14, 1.14] (span 1.28) so groups enter/exit cleanly off-screen
          const wrappedCx = reducedMotion
            ? baseCx
            : wrapRange(baseCx + timeSec * SKY_DRIFT, -0.14, 1.28);
          const deltaX = wrappedCx - baseCx;
          const deltaY = 0;

          // Fade softly as a constellation glides across off-screen wrap boundaries
          const wrapEdgeFade =
            smoothstep(-0.12, 0.04, wrappedCx) * (1 - smoothstep(0.96, 1.12, wrappedCx));
          const groupAlpha = constellationFade * wrapEdgeFade * ignite(baseCy);
          if (groupAlpha <= 0.01) return;

          const pts = constellation.stars.map((st) => {
            let nx = st.x + deltaX;
            let ny = st.y + deltaY;
            if (isCompact) {
              const relX = st.x - baseCx;
              const relY = st.y - baseCy;
              const compactCx =
                constellation.id === "cassiopeia"
                  ? wrapRange(0.2 + timeSec * SKY_DRIFT, -0.16, 1.32)
                  : constellation.id === "ursa-major"
                    ? wrapRange(0.5 + timeSec * SKY_DRIFT, -0.16, 1.32)
                    : wrapRange(0.8 + timeSec * SKY_DRIFT, -0.16, 1.32);
              nx = compactCx + relX * 1.35;
              ny = baseCy * 0.88 + 0.03 + relY * 0.9 + deltaY;
            }

            return {
              x: nx * width + pointer.curX * SKY_POINTER_X,
              y: ny * skySpanH + scrollLift * SKY_SCROLL + pointer.curY * SKY_POINTER_Y,
              mag: st.mag,
              tint: st.tint || "#f5f6ff",
              glint: st.glint,
            };
          });

          let targetHover = 0;
          if (!isCoarsePointer && !reducedMotion && pointer.x >= 0) {
            let cx = 0;
            let cy = 0;
            for (const pt of pts) {
              cx += pt.x;
              cy += pt.y;
            }
            cx /= pts.length;
            cy /= pts.length;
            const dist = Math.hypot(pointer.x - cx, pointer.y - cy);
            if (dist < 170) {
              targetHover = smoothstep(170, 35, dist);
            }
          }
          hoverStrength[idx] += (targetHover - hoverStrength[idx]) * Math.min(1, dtSec * 4.5);
          const boost = hoverStrength[idx];

          ctx.save();
          ctx.globalAlpha = 1;
          ctx.lineWidth = 0.65;
          ctx.strokeStyle = `rgba(226, 224, 255, ${(0.17 + boost * 0.18) * groupAlpha})`;
          ctx.beginPath();
          for (const [aIdx, bIdx] of constellation.edges) {
            const a = pts[aIdx];
            const b = pts[bIdx];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const len = Math.hypot(dx, dy);
            if (len < 10) continue;
            const trim = 4.5;
            const ux = (dx / len) * trim;
            const uy = (dy / len) * trim;
            ctx.moveTo(a.x + ux, a.y + uy);
            ctx.lineTo(b.x - ux, b.y - uy);
          }
          ctx.stroke();
          ctx.restore();

          for (let sIdx = 0; sIdx < pts.length; sIdx++) {
            const pt = pts[sIdx];
            const starCalm = reducedMotion
              ? 1
              : 0.93 + 0.07 * Math.sin(timeSec * 0.55 + idx * 1.9 + sIdx * 1.1);
            const alpha = Math.min(1, (0.82 + boost * 0.16) * starCalm * groupAlpha);
            const radius = 1.15 * pt.mag;

            const glowR = radius * 3.8;
            ctx.globalAlpha = alpha * 0.72;
            ctx.drawImage(getGlowSprite(pt.tint), pt.x - glowR, pt.y - glowR, glowR * 2, glowR * 2);

            ctx.globalAlpha = alpha;
            ctx.fillStyle = pt.tint;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
            ctx.fill();

            if (pt.glint) {
              drawFourPointGlint(ctx, pt.x, pt.y, 8 + boost * 3.5, alpha * 0.88, pt.tint);
            }
          }
        });
      }

      // 3. Shooting star: rare, brief, never two at once; fades away with the sunrise
      if (!reducedMotion && constellationFade > 0.01) {
        if (!shooting && timeSec >= nextShootingAt) {
          const angle = ((160 + Math.random() * 10) * Math.PI) / 180; // down and to the left, shallow
          shooting = {
            x: width * (0.35 + Math.random() * 0.6),
            y: skySpanH * (0.06 + Math.random() * 0.2),
            dx: Math.cos(angle),
            dy: Math.sin(angle), // positive = downward on screen
            speed: Math.max(520, width * 0.55),
            length: Math.max(90, width * 0.085),
            start: timeSec,
            duration: 0.85,
          };
        }
        if (shooting) {
          const t = (timeSec - shooting.start) / shooting.duration;
          if (t >= 1) {
            shooting = null;
            nextShootingAt =
              timeSec + SHOOTING_MIN_GAP + Math.random() * (SHOOTING_MAX_GAP - SHOOTING_MIN_GAP);
          } else {
            const travel = shooting.speed * shooting.duration * easeOutCubic(t);
            const hx = shooting.x + shooting.dx * travel + pointer.curX * SKY_POINTER_X;
            const hy =
              shooting.y +
              shooting.dy * travel +
              scrollLift * SKY_SCROLL +
              pointer.curY * SKY_POINTER_Y;
            // Tail grows in, then the whole streak fades out
            const tail = shooting.length * Math.min(1, t * 3);
            const tx = hx - shooting.dx * tail;
            const ty = hy - shooting.dy * tail;
            const env = Math.sin(Math.PI * Math.min(1, t * 1.05)) * constellationFade;
            const grad = ctx.createLinearGradient(tx, ty, hx, hy);
            grad.addColorStop(0, "rgba(220, 226, 255, 0)");
            grad.addColorStop(1, "rgba(255, 252, 244, 0.95)");
            ctx.globalAlpha = env;
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.3;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(hx, hy);
            ctx.stroke();
            ctx.globalAlpha = env * 0.85;
            ctx.drawImage(getGlowSprite("#fffaf0"), hx - 5, hy - 5, 10, 10);
          }
        }
      }

      ctx.globalAlpha = 1;
    };

    resize();

    let lastTime = performance.now();
    let lastDraw = 0;
    const startTime = lastTime;

    const tick = (now: number) => {
      if (FRAME_BUDGET_MS && now - lastDraw < FRAME_BUDGET_MS) return;
      lastDraw = now;
      const dtSec = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      renderFrame((now - startTime) / 1000, dtSec);
    };

    /* Runs on the shared hero frame loop, which already stops while the tab is hidden */
    const startLoop = () => {
      if (reducedMotion) {
        renderFrame(0, 0);
      } else if (isVisible) {
        lastTime = performance.now();
        startFrameTask(tick);
      }
    };

    const onResize = () => {
      resize();
      if (reducedMotion) renderFrame(0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isCoarsePointer || reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointer.x = -1;
      pointer.y = -1;
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else stopFrameTask(tick);
      },
      { rootMargin: "120px 0px" },
    );
    observer.observe(canvas);

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    const onScrollReduced = () => {
      if (reducedMotion && isVisible) renderFrame(0, 0);
    };
    if (reducedMotion) {
      window.addEventListener("scroll", onScrollReduced, { passive: true });
    }

    startLoop();

    return () => {
      stopFrameTask(tick);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      if (reducedMotion) {
        window.removeEventListener("scroll", onScrollReduced);
      }
    };
  }, [scrollProgressRef]);

  return <canvas ref={canvasRef} className="hero-dawn__canvas" aria-hidden="true" />;
}
