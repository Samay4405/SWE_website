"use client";

import { useEffect, useRef } from "react";
import { startFrameTask, stopFrameTask } from "@/lib/frameLoop";
import { HERO_INTRO, secondsSinceFirstPaint } from "@/lib/heroTimeline";

interface HeroNightSkyProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

interface Star {
  /** Position relative to the sky pivot at rest, and its angle around it */
  dx: number;
  dy: number;
  theta: number;
  r: number; // radius in CSS px
  baseAlpha: number;
  twinkles: boolean;
  twinklePeriod: number;
  twinklePhase: number;
  twinkleDepth: number;
  color: string;
  glow: boolean;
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

/** Five recognisable real-sky constellations; they turn with the rest of the sky */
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

/** Real-sky colour spread: mostly white, blue-white and pale gold, with a few deeper
 *  blue and orange stars (weights repeat the common tints) */
const STAR_TINTS = [
  "#ffffff",
  "#ffffff",
  "#ffffff",
  "#f4f6ff",
  "#e3ecff",
  "#d3e2ff",
  "#bcd2ff",
  "#fff8ec",
  "#fff0d8",
  "#ffe2bd",
  "#ffd0a2",
  "#ffbf94",
  "#efe6ff",
];

/**
 * The whole sky turns, very slowly, around a point well above the screen (like the
 * real sky around the pole star), as ONE rigid layer. The Milky Way band in Hero.css
 * is centred on the same point, so it stays put while the stars turn.
 * SKY_SPIN is radians per second: ~3px/s at the heading's distance from the pivot.
 */
const SKY_PIVOT_X = 0.62; // fraction of width
const SKY_PIVOT_Y = -1.4; // fraction of viewport height (negative = above the top)
const SKY_SPIN = 0.0018;
/** Horizontal margin (fraction of width) the turning sector extends past each edge */
const SECTOR_MARGIN_X = 0.18;
/** Shared pointer-parallax and scroll-lift factors (px), identical for every star */
const SKY_POINTER_X = 6;
const SKY_POINTER_Y = 4;
const SKY_SCROLL = 0.65;

/** Phones: height of the constellations' centres, how dim they rest compared with larger
 *  screens, and how long (ms) a tapped one stays a little brighter */
const PHONE_SKY_Y = 0.165;
const PHONE_CONSTELLATION_ALPHA = 0.5;
const TAP_GLOW_MS = 1400;

/** The annular sector (around the pivot) that covers the sky at any rotation */
interface SkySector {
  px: number;
  py: number;
  theta0: number;
  span: number;
  r0: number;
  r1: number;
}

function skySector(width: number, height: number, viewportH: number): SkySector {
  const px = width * SKY_PIVOT_X;
  const py = viewportH * SKY_PIVOT_Y;
  const left = -width * SECTOR_MARGIN_X;
  const right = width * (1 + SECTOR_MARGIN_X);
  const top = height * Y_MIN;
  const bottom = height * Y_MAX;
  const corners = [
    [left, top],
    [right, top],
    [left, bottom],
    [right, bottom],
  ];
  const angles = corners.map(([x, y]) => Math.atan2(y - py, x - px));
  const radii = corners.map(([x, y]) => Math.hypot(x - px, y - py));
  const theta0 = Math.min(...angles);
  return {
    px,
    py,
    theta0,
    span: Math.max(...angles) - theta0,
    r0: Math.max(0, top - py),
    r1: Math.max(...radii),
  };
}

/**
 * Evenly spread, non-overlapping stars over the turning sector: a jittered grid in
 * (angle, radius²) space, which is uniform by area, plus a minimum pixel separation.
 * Positions are stored relative to the pivot so a frame only has to rotate them.
 */
function generateStars(targetCount: number, width: number, height: number, sector: SkySector): Star[] {
  const rand = mulberry32(20261208);
  const density = targetCount / (width * height * Y_SPAN);
  const area = 0.5 * sector.span * (sector.r1 * sector.r1 - sector.r0 * sector.r0);
  const count = Math.round(density * area);
  const meanR = (sector.r0 + sector.r1) / 2;
  const aspect = (sector.span * meanR) / Math.max(1, sector.r1 - sector.r0);
  const rows = Math.max(12, Math.round(Math.sqrt(count / aspect)));
  const cols = Math.max(12, Math.round(count / rows));

  const minSepPx = width < 640 ? 6.5 : 7.5;
  const minSepSq = minSepPx * minSepPx;
  const hashSize = Math.max(10, Math.ceil(minSepPx * 1.5));
  const buckets = new Map<string, { x: number; y: number }[]>();
  const keyFor = (bx: number, by: number) => `${bx},${by}`;
  const isTooClose = (x: number, y: number) => {
    const bx = Math.floor(x / hashSize);
    const by = Math.floor(y / hashSize);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const list = buckets.get(keyFor(bx + dx, by + dy));
        if (!list) continue;
        for (const p of list) {
          const ddx = p.x - x;
          const ddy = p.y - y;
          if (ddx * ddx + ddy * ddy < minSepSq) return true;
        }
      }
    }
    return false;
  };
  const occupy = (x: number, y: number) => {
    const k = keyFor(Math.floor(x / hashSize), Math.floor(y / hashSize));
    const list = buckets.get(k);
    if (list) list.push({ x, y });
    else buckets.set(k, [{ x, y }]);
  };

  const r0Sq = sector.r0 * sector.r0;
  const r1Sq = sector.r1 * sector.r1;
  const stars: Star[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (rand() > 0.95) continue;
      const u = (col + 0.12 + rand() * 0.76) / cols;
      const v = (row + 0.12 + rand() * 0.76) / rows;
      const theta = sector.theta0 + u * sector.span;
      const radius = Math.sqrt(r0Sq + v * (r1Sq - r0Sq));
      const dx = Math.cos(theta) * radius;
      const dy = Math.sin(theta) * radius;
      if (isTooClose(dx, dy)) continue;
      occupy(dx, dy);

      // Magnitudes: many faint pinpricks, few bright stars (a steep power law)
      const m = Math.pow(rand(), 5);
      const r = 0.34 + m * 1.9;
      const baseAlpha = Math.min(1, 0.2 + m * 0.95 + rand() * 0.2);

      stars.push({
        dx,
        dy,
        theta,
        r,
        baseAlpha,
        twinkles: rand() < 0.26,
        twinklePeriod: 9 + rand() * 14,
        twinklePhase: rand() * Math.PI * 2,
        twinkleDepth: 0.12 + rand() * 0.14,
        color: STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)],
        // The brightest few get a soft halo, and the very brightest a four-point glint
        glow: r > 1.5,
        hasGlint: r > 1.95 && rand() < 0.3,
        glintSize: 6.5 + rand() * 4.8,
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
    let drawH = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let sector: SkySector = { px: 0, py: 0, theta0: 0, span: 1, r0: 0, r1: 1 };

    /* Clear zone: an ellipse around the heading block (canvas coordinates) where stars
       fade to a whisper and bright stars get no halo or glint */
    const zone = { cx: 0, cy: 0, rx: 0, ry: 0 };
    const measureHeading = () => {
      const hero = canvas.closest(".hero-dawn");
      const content = hero?.querySelector(".hero-dawn__content");
      const title = hero?.querySelector(".hero-dawn__title");
      if (!content || !title) {
        zone.rx = 0;
        return;
      }
      const c = content.getBoundingClientRect();
      const t = title.getBoundingClientRect();
      const k = canvas.getBoundingClientRect();
      zone.cx = t.left - k.left + t.width / 2;
      zone.cy = c.top - k.top + c.height / 2;
      zone.rx = Math.max(160, t.width * 0.66);
      zone.ry = Math.max(120, c.height * 0.68);
    };
    const headingClear = (x: number, y: number) => {
      if (!zone.rx) return 1;
      const nx = (x - zone.cx) / zone.rx;
      const ny = (y - zone.cy) / zone.ry;
      return 0.12 + 0.88 * smoothstep(0.5, 1.4, nx * nx + ny * ny);
    };
    let isVisible = true;

    // The sky turns ~3px per second, so redrawing it at 30fps looks identical to 60fps
    // at half the cost (the few-pixel pointer parallax eases just as smoothly). Frames
    // run at full rate only while something moves quickly: the opening ignite or a
    // shooting star.
    const CALM_FRAME_MS = 1000 / 30 - 2;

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
      // Stars are soft dots, so 1.5x resolution is indistinguishable from 2x while the
      // canvas has ~44% fewer pixels to clear and fill every frame
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      // Only the sky needs pixels: the section's lower part (hills, page fade) never
      // shows a star, so the canvas stops just below the star field
      drawH = Math.min(height, Math.ceil(height * (Y_MAX + 0.03)));

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(drawH * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${drawH}px`;

      const targetCount = width < 640 ? 830 : width < 1024 ? 1500 : 2200;
      sector = skySector(width, height, window.innerHeight);
      stars = generateStars(targetCount, width, height, sector);
      measureHeading();
    };

    const renderFrame = (timeSec: number, dtSec: number) => {
      const p = scrollProgressRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, drawH);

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

      // Sky rotation this frame. Stars that have turned past the sector's far edge are
      // drawn one sector-span back, re-entering off-screen on the other side.
      const phi = reducedMotion ? 0 : (timeSec * SKY_SPIN) % sector.span;
      const cosA = Math.cos(phi);
      const sinA = Math.sin(phi);
      const cosB = Math.cos(phi - sector.span);
      const sinB = Math.sin(phi - sector.span);
      const wrapAt = sector.theta0 + sector.span - phi;
      const offX = sector.px + pointer.curX * SKY_POINTER_X;
      const offY = sector.py + scrollLift * SKY_SCROLL + pointer.curY * SKY_POINTER_Y;
      const dawnThreshold = 0.88 - p * 0.96;

      // 1. Background stars: one rigid, slowly turning sky
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const wrapped = s.theta >= wrapAt;
        const c = wrapped ? cosB : cosA;
        const sn = wrapped ? sinB : sinA;
        const px = offX + s.dx * c - s.dy * sn;
        if (px < -6 || px > width + 6) continue;
        const py = offY + s.dx * sn + s.dy * c;
        const curY = py / height;

        // Feather the top and bottom of the sky so nothing pops at the edges
        const edgeFade =
          smoothstep(Y_MIN, Y_MIN + 0.03, curY) * (1 - smoothstep(Y_MAX - 0.05, Y_MAX, curY));
        if (edgeFade <= 0.01) continue;
        const dawnVisibility = smoothstep(curY - 0.16, curY + 0.14, dawnThreshold);
        if (dawnVisibility <= 0.01) continue;
        // Thicker air near the horizon dims the stars
        const altitude = 0.22 + 0.78 * (1 - smoothstep(0.48, Y_MAX, curY));

        let twinkle = 1;
        if (!reducedMotion && s.twinkles) {
          const wave = Math.sin((timeSec * Math.PI * 2) / s.twinklePeriod + s.twinklePhase);
          twinkle = 1 - s.twinkleDepth * Math.pow(Math.max(0, wave), 4);
        }

        // Thin the sky behind the heading so it never competes with the text
        const clear = headingClear(px, py);
        const alpha =
          s.baseAlpha * twinkle * dawnVisibility * edgeFade * altitude * clear * ignite(curY);
        if (alpha <= 0.015) continue;

        if (s.glow && clear > 0.7) {
          const glowR = s.r * 4.2;
          ctx.globalAlpha = alpha * 0.42;
          ctx.drawImage(getGlowSprite(s.color), px - glowR, py - glowR, glowR * 2, glowR * 2);
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        if (s.r < 0.8) {
          // Pinpricks: a square is indistinguishable from a circle at this size, and far
          // cheaper than building and filling an arc path
          const d = s.r * 1.8;
          ctx.fillRect(px - d / 2, py - d / 2, d, d);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        if (s.hasGlint && clear > 0.9 && alpha > 0.42 && curY < 0.56) {
          drawFourPointGlint(ctx, px, py, s.glintSize, alpha, s.color);
        }
      }

      // 2. Constellations turn rigidly with the sky. Their linking lines rest at near
      //    invisible strength and only firm up a little when the pointer is near.
      const constellationFade = Math.max(0, 1 - p * 1.55);
      if (constellationFade > 0.01) {
        CONSTELLATIONS.forEach((constellation, idx) => {
          // Three are plenty for a phone's narrow sky
          if (isCompact && (constellation.id === "lyra" || constellation.id === "cygnus")) {
            return;
          }

          let sumX = 0;
          let sumY = 0;
          for (const st of constellation.stars) {
            sumX += st.x;
            sumY += st.y;
          }
          const baseCx = sumX / constellation.stars.length;
          const baseCy = sumY / constellation.stars.length;

          // Rest positions relative to the pivot (phones spread three across the narrow sky)
          const compactCx =
            constellation.id === "cassiopeia" ? 0.2 : constellation.id === "ursa-major" ? 0.5 : 0.8;
          let cx = 0;
          let cy = 0;
          const rest = constellation.stars.map((st) => {
            let nx = st.x;
            let ny = st.y;
            if (isCompact) {
              nx = compactCx + (st.x - baseCx) * 1.35;
              // Between the navbar and the title
              ny = PHONE_SKY_Y + (st.y - baseCy) * 0.8;
            }
            const rx = nx * width - sector.px;
            const ry = ny * skySpanH - sector.py;
            cx += rx;
            cy += ry;
            return { rx, ry };
          });
          cx /= rest.length;
          cy /= rest.length;

          // The group wraps as a whole, by its centre's angle
          const g = Math.atan2(cy, cx) + phi >= sector.theta0 + sector.span ? phi - sector.span : phi;
          const gc = Math.cos(g);
          const gs = Math.sin(g);
          const screenCx = (offX + cx * gc - cy * gs) / width;

          const wrapEdgeFade =
            smoothstep(-0.12, 0.04, screenCx) * (1 - smoothstep(0.96, 1.12, screenCx));
          const groupAlpha = constellationFade * wrapEdgeFade * ignite(baseCy);
          if (groupAlpha <= 0.01) return;

          const pts = constellation.stars.map((st, k) => ({
            x: offX + rest[k].rx * gc - rest[k].ry * gs,
            y: offY + rest[k].rx * gs + rest[k].ry * gc,
            mag: st.mag,
            tint: st.tint || "#f5f6ff",
            glint: st.glint,
          }));

          let targetHover = 0;
          if (!reducedMotion && pointer.x >= 0) {
            let cx = 0;
            let cy = 0;
            for (const pt of pts) {
              cx += pt.x;
              cy += pt.y;
            }
            cx /= pts.length;
            cy /= pts.length;
            const dist = Math.hypot(pointer.x - cx, pointer.y - cy);
            const reach = isCompact ? 100 : 170;
            if (dist < reach) {
              targetHover = smoothstep(reach, 35, dist);
            }
          }
          hoverStrength[idx] += (targetHover - hoverStrength[idx]) * Math.min(1, dtSec * 4.5);
          const boost = hoverStrength[idx];

          ctx.save();
          ctx.globalAlpha = 1;
          ctx.lineWidth = 0.65;
          ctx.strokeStyle = `rgba(226, 224, 255, ${(0.045 + boost * 0.14) * groupAlpha})`;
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
            const rest = isCompact
              ? 0.82 * PHONE_CONSTELLATION_ALPHA * headingClear(pt.x, pt.y)
              : 0.82;
            const alpha = Math.min(1, (rest + boost * 0.16) * starCalm * groupAlpha);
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
      const busy =
        shooting !== null ||
        introSeconds() < HERO_INTRO.starsStart + HERO_INTRO.starsDuration + 0.2;
      if (!busy && now - lastDraw < CALM_FRAME_MS) return;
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

    // Touch screens have no hover, so a tap briefly plays that part
    let tapTimer: number | undefined;
    const onPointerDown = (e: PointerEvent) => {
      if (!isCoarsePointer || reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      window.clearTimeout(tapTimer);
      tapTimer = window.setTimeout(onPointerLeave, TAP_GLOW_MS);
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
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    const onScrollReduced = () => {
      if (reducedMotion && isVisible) renderFrame(0, 0);
    };
    if (reducedMotion) {
      window.addEventListener("scroll", onScrollReduced, { passive: true });
    }

    document.fonts?.ready.then(measureHeading);

    startLoop();

    return () => {
      stopFrameTask(tick);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.clearTimeout(tapTimer);
      document.removeEventListener("pointerleave", onPointerLeave);
      if (reducedMotion) {
        window.removeEventListener("scroll", onScrollReduced);
      }
    };
  }, [scrollProgressRef]);

  return <canvas ref={canvasRef} className="hero-dawn__canvas" aria-hidden="true" />;
}
