"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import Image from "next/image";
import { heroPioneers } from "@/content/heroPioneers";
import "./HeroConstellation.css";

/* ─────────────────────────────────────────────
   An edge-to-edge scientific network framing the hero copy.

   Stars are sampled across the whole hero, densest at the edges and fading
   out towards a protected clear zone around the heading, so the type always
   has room to breathe. Pioneers (women in STEM) are placed in the free space
   beside the copy and rendered as HTML buttons, so they are focusable.

   Rendering is split in two canvases:
   - base: mesh lines, points and dust; redrawn only when something moves
   - fx:   travelling light, the cursor web and the card leader line;
           redrawn every frame (skipped entirely for reduced motion)
   ───────────────────────────────────────────── */

type RegionKey = "L" | "R" | "T" | "B";
type Mode = "wide" | "medium" | "narrow";

interface Slot {
  id: string;
  region: RegionKey;
  u: number; // 0..1 across the region
  v: number; // 0..1 down the region
  size: number; // core diameter, px (three tiers: 12 / 9 / 7)
  pulse?: 1 | 2;
  minW?: number; // only when the hero is at least this wide
}

const SLOTS: Record<Mode, Slot[]> = {
  wide: [
    { id: "ada-lovelace", region: "L", u: 0.62, v: 0.1, size: 9 },
    { id: "marie-curie", region: "L", u: 0.32, v: 0.4, size: 12, pulse: 1 },
    { id: "rosalind-franklin", region: "L", u: 0.72, v: 0.64, size: 7 },
    { id: "janaki-ammal", region: "L", u: 0.36, v: 0.9, size: 9 },
    { id: "katherine-johnson", region: "R", u: 0.36, v: 0.12, size: 9 },
    { id: "kalpana-chawla", region: "R", u: 0.68, v: 0.4, size: 12, pulse: 2 },
    { id: "hedy-lamarr", region: "R", u: 0.28, v: 0.66, size: 7 },
    { id: "grace-hopper", region: "R", u: 0.64, v: 0.9, size: 9 },
  ],
  medium: [
    { id: "ada-lovelace", region: "L", u: 0.55, v: 0.12, size: 9 },
    { id: "marie-curie", region: "L", u: 0.42, v: 0.5, size: 12, pulse: 1 },
    { id: "janaki-ammal", region: "L", u: 0.56, v: 0.88, size: 9 },
    { id: "katherine-johnson", region: "R", u: 0.45, v: 0.12, size: 9 },
    { id: "kalpana-chawla", region: "R", u: 0.58, v: 0.5, size: 12, pulse: 2 },
    { id: "grace-hopper", region: "R", u: 0.44, v: 0.88, size: 9 },
  ],
  narrow: [
    { id: "ada-lovelace", region: "T", u: 0.16, v: 0.14, size: 9 },
    { id: "rosalind-franklin", region: "T", u: 0.5, v: 0.62, size: 7, minW: 600 },
    { id: "kalpana-chawla", region: "T", u: 0.8, v: 0.12, size: 12, pulse: 1 },
    { id: "marie-curie", region: "B", u: 0.22, v: 0.78, size: 12 },
    { id: "grace-hopper", region: "B", u: 0.52, v: 0.4, size: 7, minW: 600 },
    { id: "katherine-johnson", region: "B", u: 0.8, v: 0.84, size: 9, pulse: 2 },
  ],
};

/* Annotation tags: targets as fractions of the hero */
const TAGS: Record<Mode, { text: string; u: number; v: number }[]> = {
  wide: [
    { text: "Discovery", u: 0.12, v: 0.26 },
    { text: "Research", u: 0.06, v: 0.62 },
    { text: "Innovation", u: 0.88, v: 0.24 },
    { text: "Engineering", u: 0.93, v: 0.64 },
  ],
  medium: [
    { text: "Discovery", u: 0.08, v: 0.3 },
    { text: "Engineering", u: 0.92, v: 0.7 },
  ],
  narrow: [],
};

const CURSOR_REACH = 150; // px: points within this distance link to the cursor
const CURSOR_LINKS = 5;
const DRAG_THRESHOLD = 5; // px of travel before a press becomes a drag

/* Restrained two-tone palette from the brand purple, plus a rare yellow point */
const TONES = [
  { base: "96, 66, 210", light: "150, 128, 240" }, // indigo violet
  { base: "150, 92, 224", light: "198, 166, 246" }, // soft orchid
  { base: "212, 185, 63", light: "238, 222, 150" }, // brand yellow
] as const;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface RtNode {
  bx: number;
  by: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  k: number; // spring stiffness
  damp: number;
  pull: number; // magnet strength
  r: number; // point radius
  tone: 0 | 1 | 2;
  hub: boolean;
  fade: number; // 0..1, quieter near the copy
  pioneer: number; // index into `placed`, or -1
  nbr: number[]; // every connected node
}

interface Dust {
  x: number;
  y: number;
  r: number;
  a: number;
  tone: 0 | 1;
}

interface Edge {
  a: number;
  b: number;
  len: number;
  lit: boolean;
}

interface Comet {
  e: number; // edge index
  dur: number; // s
  cycle: number; // s, dur + rest
  phase: number; // s
  rev: boolean;
}

interface Placed {
  id: string;
  no: number;
  size: number;
  pulse?: 1 | 2;
  align: "start" | "center" | "end";
  side: "below" | "above";
}

interface Tag {
  text: string;
  node: number;
  meta: string;
  flip: boolean; // label sits to the left of its point
}

interface Runtime {
  W: number;
  H: number;
  navH: number;
  content: Rect;
  keepOut: Rect;
  nodes: RtNode[];
  dust: Dust[];
  edges: Edge[];
  comets: Comet[];
  maxLen: number;
  pioneerNode: Map<string, number>; // pioneer id -> node index
}

interface Drag {
  idx: number;
  pointerId: number;
  startX: number;
  startY: number;
  grabX: number; // pointer offset from the node at grab time
  grabY: number;
  fromX: number; // node position when the drag started
  fromY: number;
  moved: boolean;
  pioneerId: string | null;
  pointerType: string;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inflate(r: Rect, p: number): Rect {
  return { x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p };
}

function inside(x: number, y: number, r: Rect) {
  return x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
}

/** Distance from a point to a rectangle (0 inside) */
function distToRect(x: number, y: number, r: Rect) {
  const dx = Math.max(r.x - x, 0, x - (r.x + r.w));
  const dy = Math.max(r.y - y, 0, y - (r.y + r.h));
  return Math.hypot(dx, dy);
}

function smooth(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function overlapArea(a: Rect, b: Rect) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

function segmentHitsRect(x1: number, y1: number, x2: number, y2: number, r: Rect) {
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    if (inside(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r)) return true;
  }
  return false;
}

/** Move a point to the nearest outside edge of `r` if it is inside */
function pushOut(x: number, y: number, r: Rect): [number, number] {
  if (x <= r.x || x >= r.x + r.w || y <= r.y || y >= r.y + r.h) return [x, y];
  const dl = x - r.x;
  const dr = r.x + r.w - x;
  const dt = y - r.y;
  const db = r.y + r.h - y;
  const m = Math.min(dl, dr, dt, db);
  if (m === dl) return [r.x, y];
  if (m === dr) return [r.x + r.w, y];
  if (m === dt) return [x, r.y];
  return [x, r.y + r.h];
}

function relRect(el: Element, origin: DOMRect): Rect {
  const r = el.getBoundingClientRect();
  return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
}

function sizeCanvas(cv: HTMLCanvasElement, ctx: CanvasRenderingContext2D, W: number, H: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const CARD_ID = "hero-pioneer-card";
const pad2 = (n: number) => String(n).padStart(2, "0");

export function HeroConstellation({
  heroRef,
  contentRef,
}: {
  heroRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const nodeEls = useRef(new Map<string, HTMLDivElement>());
  const tagEls = useRef(new Map<number, HTMLDivElement>());
  const rt = useRef<Runtime | null>(null);
  const activeRef = useRef<string | null>(null);
  const cardBox = useRef<Rect | null>(null); // where the open card sits, for the leader line
  const dirty = useRef(true);
  const pointerType = useRef<string>("mouse");
  const suppressClick = useRef(false);
  const leaveTimer = useRef<number | null>(null);

  const [placed, setPlaced] = useState<Placed[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null); // last card content, kept while fading out
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);

  const activate = useCallback((id: string | null) => {
    if (leaveTimer.current) {
      window.clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    activeRef.current = id;
    if (!id) cardBox.current = null;
    dirty.current = true;
    setActive(id);
    if (id) setShown(id);
  }, []);

  const deactivateSoon = useCallback(() => {
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => activate(null), 70);
  }, [activate]);

  /* ── Build, animate, drag and draw ── */
  useEffect(() => {
    const hero = heroRef.current;
    const content = contentRef.current;
    const canvas = canvasRef.current;
    const fxCanvas = fxRef.current;
    if (!hero || !content || !canvas || !fxCanvas) return;
    const ctx = canvas.getContext("2d");
    const fx = fxCanvas.getContext("2d");
    if (!ctx || !fx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mx = -9999;
    let my = -9999;
    let mouseIn = false;
    let visible = true;
    let raf = 0;
    let placedKey = "";
    let tagKey = "";
    let layoutKey = "";
    let drag: Drag | null = null;
    // Where visitors dropped nodes, kept (as fractions) across resizes of the same layout
    const moved = new Map<number, { fx: number; fy: number }>();

    const build = () => {
      const W = hero.clientWidth;
      const H = hero.clientHeight;
      const hr = hero.getBoundingClientRect();
      const c = relRect(content, hr);
      const header = document.querySelector("header");
      const navH = header ? header.offsetHeight : 64;
      const small = W < 640;

      sizeCanvas(canvas, ctx, W, H);
      sizeCanvas(fxCanvas, fx, W, H);

      /* Pioneer regions: the free space beside, above and below the copy */
      const P = small ? 14 : 28;
      const G = small ? 24 : 48;
      const top = navH + P * 0.6;
      const bottom = H - (small ? 50 : 70); // the plate captions live below this line
      const flankW = c.x - G - P;
      const mode: Mode = flankW >= 190 ? "wide" : flankW >= 120 ? "medium" : "narrow";
      const bandX = mode === "narrow" ? P : c.x;
      const bandW = mode === "narrow" ? W - 2 * P : c.w;
      const regions: Record<RegionKey, Rect | null> = {
        L: mode === "narrow" ? null : { x: P, y: top, w: flankW, h: bottom - top },
        R:
          mode === "narrow"
            ? null
            : { x: c.x + c.w + G, y: top, w: W - P - (c.x + c.w + G), h: bottom - top },
        T: { x: bandX, y: top, w: bandW, h: c.y - G - top },
        B: { x: bandX, y: c.y + c.h + G, w: bandW, h: bottom - (c.y + c.h + G) },
      };

      const rand = mulberry32(mode === "wide" ? 1098 : mode === "medium" ? 2207 : 3301);
      const nodes: RtNode[] = [];
      const pioneerNode = new Map<string, number>();
      const nextPlaced: Placed[] = [];

      /* The clear zone keeps breathing room around the heading and buttons */
      const gx = small ? 4 : Math.max(36, Math.min(96, W * 0.05));
      const gy = small ? 22 : 30;
      const clear: Rect = { x: c.x - gx, y: c.y - gy, w: c.w + 2 * gx, h: c.h + 2 * gy };
      const reach = small ? 80 : 210; // distance over which the network reaches full density

      const makeNode = (
        bx: number,
        by: number,
        pioneer: number,
        r = 0,
        tone: 0 | 1 | 2 = 0,
        hub = false,
      ): RtNode => ({
        bx,
        by,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        k: 0.06 + rand() * 0.06,
        damp: 0.18 + rand() * 0.1,
        pull: 0.3 + rand() * 0.2,
        r,
        tone,
        hub,
        fade: 0.45 + 0.55 * smooth(0, 150, distToRect(bx, by, clear)),
        pioneer,
        nbr: [],
      });

      // Pioneers
      const labelZones: Rect[] = [];
      for (const s of SLOTS[mode]) {
        const r = regions[s.region];
        const band = s.region === "T" || s.region === "B";
        if (s.minW && W < s.minW) continue;
        if (!r || r.w < 40 || r.h < (band ? 62 : 140)) continue;
        const x = r.x + s.u * r.w;
        const y = Math.min(r.y + s.v * r.h, bottom - 18); // room for the label below
        const align: Placed["align"] = x < 90 ? "start" : x > W - 90 ? "end" : "center";
        const side: Placed["side"] = s.region === "B" && y + 30 > bottom ? "above" : "below";
        pioneerNode.set(s.id, nodes.length);
        nodes.push(makeNode(x, y, nextPlaced.length));
        nodes[nodes.length - 1].fade = 1;
        const no = heroPioneers.findIndex((p) => p.id === s.id) + 1;
        nextPlaced.push({ id: s.id, no, size: s.size, pulse: s.pulse, align, side });
        // Approximate the caption box so no point lands on the name
        const label = heroPioneers[no - 1]?.label ?? "";
        const lw = (label.length + 3) * 6.6 + 6;
        const lx = align === "start" ? x - 12 : align === "end" ? x - lw + 12 : x - lw / 2;
        const ly = side === "below" ? y + s.size / 2 + 6 : y - s.size / 2 - 22;
        labelZones.push({ x: lx - 6, y: ly - 4, w: lw + 12, h: 22 });
      }

      // Plate captions along the bottom edge stay clear too
      hero.querySelectorAll(".hero-net__caption").forEach((el) => labelZones.push(inflate(relRect(el, hr), 10)));

      /* Points: across the whole hero, densest at the edges, in organic clusters */
      const domain: Rect = { x: 6, y: navH + 8, w: W - 12, h: H - navH - 14 };
      const centres: [number, number][] = nodes.map((n) => [n.bx, n.by]);
      for (let i = 0; i < (small ? 6 : 12); i++) {
        let x = 0;
        let y = 0;
        for (let t = 0; t < 30; t++) {
          x = domain.x + rand() * domain.w;
          y = domain.y + rand() * domain.h;
          if (!inside(x, y, clear)) break;
        }
        centres.push([x, y]);
      }
      const sigma = small ? 70 : 110;
      const cluster = (x: number, y: number) => {
        let m = 0;
        for (const [cx, cy] of centres) {
          m = Math.max(m, Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * sigma * sigma)));
        }
        return m;
      };
      const density = (x: number, y: number) =>
        (0.18 + 0.82 * smooth(0, reach, distToRect(x, y, clear))) * (0.32 + 0.68 * cluster(x, y));
      const blocked = (x: number, y: number) => inside(x, y, clear) || labelZones.some((z) => inside(x, y, z));

      const freeArea = domain.w * domain.h - clear.w * clear.h;
      const want = Math.max(36, Math.min(320, Math.round(freeArea / (small ? 2300 : 2600))));
      const minD = small ? 13 : 15;
      let got = 0;
      for (let tries = 0; got < want && tries < want * 140; tries++) {
        const x = domain.x + rand() * domain.w;
        const y = domain.y + rand() * domain.h;
        if (blocked(x, y) || rand() > density(x, y)) continue;
        if (nodes.some((n) => Math.abs(n.bx - x) < 40 && Math.hypot(n.bx - x, n.by - y) < (n.pioneer >= 0 ? minD + 16 : minD)))
          continue;
        const hub = rand() < 0.09;
        const tone: 0 | 1 = rand() < 0.38 ? 1 : 0;
        nodes.push(makeNode(x, y, -1, hub ? 2.1 + rand() * 0.5 : 0.9 + rand() * 0.8, tone, hub));
        got++;
      }

      // Unconnected dust for depth
      const dust: Dust[] = [];
      for (let i = 0, tries = 0; i < want * 0.55 && tries < want * 20; tries++) {
        const x = domain.x + rand() * domain.w;
        const y = domain.y + rand() * domain.h;
        if (blocked(x, y) || rand() > density(x, y)) continue;
        const f = 0.45 + 0.55 * smooth(0, 150, distToRect(x, y, clear));
        dust.push({ x, y, r: 0.5 + rand() * 0.5, a: (0.16 + rand() * 0.2) * f, tone: rand() < 0.5 ? 0 : 1 });
        i++;
      }

      // Two quiet brand-yellow points
      const stars = nodes.map((_, i) => i).filter((i) => nodes[i].pioneer < 0 && !nodes[i].hub && nodes[i].fade > 0.9);
      for (let s = 0; s < 2 && stars.length > 8; s++) {
        const i = stars[Math.floor(rand() * stars.length)];
        nodes[i].tone = 2;
        nodes[i].r = 1.7;
      }

      // Edges: a fine triangulated mesh of near neighbours that never enters the clear zone
      const keepOut = inflate(c, 12);
      const maxLen = small ? 74 : 92;
      const seen = new Set<string>();
      const edges: Edge[] = [];
      nodes.forEach((a, i) => {
        const near: [number, number][] = [];
        nodes.forEach((b, j) => {
          if (j === i) return;
          const d = Math.hypot(a.bx - b.bx, a.by - b.by);
          if (d < maxLen * 1.7) near.push([d, j]);
        });
        near.sort((p, q) => p[0] - q[0]);
        const k = a.pioneer >= 0 ? 6 : a.hub ? 4 : 3;
        let added = 0;
        for (const [d, j] of near) {
          if (added >= k || (d > maxLen && added >= 2)) break;
          const b = nodes[j];
          if (segmentHitsRect(a.bx, a.by, b.bx, b.by, clear)) continue;
          const key = i < j ? `${i}-${j}` : `${j}-${i}`;
          added++;
          if (seen.has(key)) continue;
          seen.add(key);
          edges.push({ a: i, b: j, len: d, lit: rand() < 0.07 });
        }
      });
      for (const e of edges) {
        nodes[e.a].nbr.push(e.b);
        nodes[e.b].nbr.push(e.a);
      }

      // Light travelling along a few of the stronger connections
      const cometWant = mode === "wide" ? 6 : 3;
      const candidates = edges
        .map((e, i) => ({ e, i }))
        .filter(
          ({ e }) =>
            e.len > 40 &&
            (nodes[e.a].pioneer >= 0 || nodes[e.b].pioneer >= 0 || nodes[e.a].hub || nodes[e.b].hub),
        );
      const comets: Comet[] = [];
      for (let n = 0; n < cometWant && candidates.length; n++) {
        const pick = candidates.splice(Math.floor(rand() * candidates.length), 1)[0];
        const dur = 1.4 + rand() * 1.2;
        const cycle = dur + 4 + rand() * 7;
        comets.push({ e: pick.i, dur, cycle, phase: rand() * cycle, rev: rand() < 0.5 });
      }

      // Restore dropped positions if the layout is the same one
      const key = `${mode}:${nodes.length}`;
      if (key !== layoutKey) {
        moved.clear();
        layoutKey = key;
      }
      const dropOut = inflate(c, 18);
      moved.forEach(({ fx: fx0, fy }, i) => {
        const n = nodes[i];
        if (!n) return;
        [n.bx, n.by] = pushOut(fx0 * W, fy * H, dropOut);
      });

      // Annotation tags anchored to quiet points, clear of the copy and every pioneer
      const nextTags: Tag[] = [];
      for (const t of TAGS[mode]) {
        const tx = t.u * W;
        const ty = t.v * H;
        const flip = tx > W / 2;
        let best = -1;
        let bestD = Infinity;
        nodes.forEach((n, i) => {
          if (n.pioneer >= 0 || n.tone === 2 || nextTags.some((g) => g.node === i)) return;
          const box: Rect = { x: flip ? n.bx - 120 : n.bx, y: n.by - 22, w: 120, h: 30 };
          if (box.x < 8 || box.x + box.w > W - 8 || box.y < navH + 6) return;
          if (overlapArea(box, clear) > 0 || labelZones.some((z) => overlapArea(box, z) > 0)) return;
          if (nodes.some((p) => p.pioneer >= 0 && Math.hypot(p.bx - n.bx, p.by - n.by) < 70)) return;
          const d = Math.hypot(n.bx - tx, n.by - ty);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        if (best < 0) continue;
        const n = nodes[best];
        n.hub = true;
        n.r = Math.max(n.r, 2.2);
        n.fade = 1;
        nextTags.push({ text: t.text, node: best, meta: `${pad2(n.nbr.length)} links`, flip });
      }

      rt.current = { W, H, navH, content: c, keepOut, nodes, dust, edges, comets, maxLen, pioneerNode };
      dirty.current = true;

      const pk = JSON.stringify(nextPlaced);
      if (pk !== placedKey) {
        placedKey = pk;
        setPlaced(nextPlaced);
      }
      const tk = JSON.stringify(nextTags);
      if (tk !== tagKey) {
        tagKey = tk;
        setTags(nextTags);
      }
    };

    const applyDom = () => {
      const s = rt.current;
      if (!s) return;
      s.pioneerNode.forEach((idx, id) => {
        const el = nodeEls.current.get(id);
        const n = s.nodes[idx];
        if (el) el.style.transform = `translate3d(${(n.bx + n.ox).toFixed(2)}px, ${(n.by + n.oy).toFixed(2)}px, 0)`;
      });
      tagEls.current.forEach((el, idx) => {
        const n = s.nodes[idx];
        if (n) el.style.transform = `translate3d(${(n.bx + n.ox).toFixed(2)}px, ${(n.by + n.oy).toFixed(2)}px, 0)`;
      });
    };

    const px = (n: RtNode) => n.bx + n.ox;
    const py = (n: RtNode) => n.by + n.oy;

    const drawBase = () => {
      const s = rt.current;
      if (!s) return;
      ctx.clearRect(0, 0, s.W, s.H);
      const act = activeRef.current ? s.pioneerNode.get(activeRef.current) ?? -1 : -1;
      const held = drag?.moved ? drag.idx : -1;
      const focus = act >= 0 ? act : held;
      const near = new Set(focus >= 0 ? s.nodes[focus].nbr : []);
      const quiet = focus >= 0 ? 0.55 : 1; // hovering a pioneer quiets the rest of the web

      // Dust
      for (const d of s.dust) {
        ctx.fillStyle = `rgba(${TONES[d.tone].base}, ${d.a * quiet})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mesh lines: hairlines, muted, quieter near the copy
      ctx.lineCap = "round";
      const span = s.maxLen * 1.7;
      for (const e of s.edges) {
        const na = s.nodes[e.a];
        const nb = s.nodes[e.b];
        const x1 = px(na);
        const y1 = py(na);
        const x2 = px(nb);
        const y2 = py(nb);
        const hot = e.a === focus || e.b === focus;
        const major = na.pioneer >= 0 || nb.pioneer >= 0 || na.hub || nb.hub;
        const stretch = Math.hypot(x2 - x1, y2 - y1);
        let alpha = (major ? 0.36 : 0.26) * (1 - (Math.min(e.len, span) / span) * 0.45) * Math.min(na.fade, nb.fade);
        if (e.lit) alpha = Math.min(0.55, alpha * 1.8);
        alpha *= Math.max(0.35, Math.min(1, e.len / Math.max(stretch, 1))); // stretched lines thin out
        alpha *= hot ? 1 : quiet;
        if (hot) alpha = 0.72;
        if (segmentHitsRect(x1, y1, x2, y2, s.keepOut)) alpha = Math.min(alpha, 0.05);
        ctx.strokeStyle = hot || e.lit ? `rgba(109, 40, 217, ${alpha})` : `rgba(112, 98, 204, ${alpha})`;
        ctx.lineWidth = hot ? 1 : e.lit ? 0.85 : 0.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Points: flat, geometric markers (pioneers are HTML buttons)
      s.nodes.forEach((n, i) => {
        if (n.pioneer >= 0) return;
        const x = px(n);
        const y = py(n);
        const isNear = near.has(i);
        let grow = i === held ? 1.6 : isNear ? 1.3 : 1;
        if (mouseIn && !drag && !reduce) {
          const d = Math.hypot(x - mx, y - my);
          if (d < CURSOR_REACH) grow *= 1 + (1 - d / CURSOR_REACH) * 0.3;
        }
        const r = n.r * grow;
        const a = Math.min(1, (n.hub ? 1 : 0.85) * n.fade * (isNear || i === held ? 1 : quiet));
        const t = TONES[n.tone];
        if (n.hub || isNear) {
          // Hairline marker ring, as on a data plot
          ctx.strokeStyle = `rgba(${t.base}, ${isNear ? 0.6 : 0.3 * a})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.arc(x, y, r + 2.8, 0, Math.PI * 2);
          ctx.stroke();
          const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
          g.addColorStop(0, `rgba(${t.light}, ${a})`);
          g.addColorStop(1, `rgba(${t.base}, ${a})`);
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = `rgba(${t.base}, ${a})`;
        }
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        if (r >= 2) {
          // A single pin-prick of gloss
          ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * a})`;
          ctx.beginPath();
          ctx.arc(x - r * 0.36, y - r * 0.36, Math.max(0.5, r * 0.3), 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };

    const drawFx = (now: number) => {
      const s = rt.current;
      if (!s) return;
      fx.clearRect(0, 0, s.W, s.H);
      const t = now / 1000;
      const act = activeRef.current ? s.pioneerNode.get(activeRef.current) ?? -1 : -1;
      const held = drag?.moved ? drag.idx : -1;
      const focus = act >= 0 ? act : held;

      // Light travelling along selected connections
      if (!reduce && focus < 0) {
        for (const c of s.comets) {
          const p = ((t + c.phase) % c.cycle) / c.dur;
          if (p > 1) continue;
          const e = s.edges[c.e];
          const A = s.nodes[c.rev ? e.b : e.a];
          const B = s.nodes[c.rev ? e.a : e.b];
          const ease = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
          const x1 = px(A);
          const y1 = py(A);
          const x2 = px(B);
          const y2 = py(B);
          const L = Math.hypot(x2 - x1, y2 - y1) || 1;
          const hx = x1 + (x2 - x1) * ease;
          const hy = y1 + (y2 - y1) * ease;
          const tail = Math.min(26, L * ease);
          const tx = hx - ((x2 - x1) / L) * tail;
          const ty = hy - ((y2 - y1) / L) * tail;
          const a = Math.sin(Math.PI * p);
          const g = fx.createLinearGradient(tx, ty, hx, hy);
          g.addColorStop(0, "rgba(167, 139, 250, 0)");
          g.addColorStop(1, `rgba(109, 40, 217, ${0.7 * a})`);
          fx.strokeStyle = g;
          fx.lineWidth = 1.1;
          fx.lineCap = "round";
          fx.beginPath();
          fx.moveTo(tx, ty);
          fx.lineTo(hx, hy);
          fx.stroke();
          fx.fillStyle = `rgba(109, 40, 217, ${0.85 * a})`;
          fx.beginPath();
          fx.arc(hx, hy, 1.3, 0, Math.PI * 2);
          fx.fill();
        }
      }

      // Signal flowing out of the focused pioneer along its connections
      if (focus >= 0 && !reduce) {
        const f = s.nodes[focus];
        fx.save();
        fx.setLineDash([2, 6]);
        fx.lineDashOffset = -now / 30;
        fx.strokeStyle = "rgba(255, 255, 255, 0.95)";
        fx.lineWidth = 1.1;
        for (const j of f.nbr) {
          const b = s.nodes[j];
          if (segmentHitsRect(px(f), py(f), px(b), py(b), s.keepOut)) continue;
          fx.beginPath();
          fx.moveTo(px(f), py(f));
          fx.lineTo(px(b), py(b));
          fx.stroke();
        }
        fx.restore();
      }

      // Leader line from the active pioneer to its card, like a figure annotation
      const box = cardBox.current;
      if (act >= 0 && box && !drag?.moved) {
        const n = s.nodes[act];
        const x = px(n);
        const y = py(n);
        const cx = Math.min(Math.max(x, box.x + 18), box.x + box.w - 18);
        const cy = Math.min(Math.max(y, box.y + 18), box.y + box.h - 18);
        const dl = Math.abs(x - box.x);
        const dr = Math.abs(x - (box.x + box.w));
        const dt = Math.abs(y - box.y);
        const db = Math.abs(y - (box.y + box.h));
        const m = Math.min(dl, dr, dt, db);
        const ex = m === dl ? box.x : m === dr ? box.x + box.w : cx;
        const ey = m === dt ? box.y : m === db ? box.y + box.h : cy;
        const len = Math.hypot(ex - x, ey - y);
        if (len > 20) {
          const ux = (ex - x) / len;
          const uy = (ey - y) / len;
          fx.save();
          fx.setLineDash([1.5, 3]);
          fx.strokeStyle = "rgba(109, 40, 217, 0.55)";
          fx.lineWidth = 1;
          fx.beginPath();
          fx.moveTo(x + ux * 14, y + uy * 14);
          fx.lineTo(ex, ey);
          fx.stroke();
          fx.restore();
        }
      }

      // The cursor joins the network
      if (mouseIn && !reduce && !drag) {
        const near: [number, number][] = [];
        s.nodes.forEach((n, i) => {
          const d = Math.hypot(px(n) - mx, py(n) - my);
          if (d < CURSOR_REACH) near.push([d, i]);
        });
        near.sort((p, q) => p[0] - q[0]);
        const overCopy = inside(mx, my, s.keepOut);
        const fade = overCopy ? 0.2 : 1;
        for (const [d, i] of near.slice(0, CURSOR_LINKS)) {
          const n = s.nodes[i];
          const a = (1 - d / CURSOR_REACH) * 0.5 * fade;
          fx.strokeStyle = `rgba(109, 40, 217, ${a})`;
          fx.lineWidth = 0.7;
          fx.beginPath();
          fx.moveTo(mx, my);
          fx.lineTo(px(n), py(n));
          fx.stroke();
        }
        if (near.length) {
          fx.strokeStyle = `rgba(109, 40, 217, ${0.4 * fade})`;
          fx.lineWidth = 0.75;
          fx.beginPath();
          fx.arc(mx, my, 7, 0, Math.PI * 2);
          fx.stroke();
          fx.fillStyle = `rgba(109, 40, 217, ${0.9 * fade})`;
          fx.beginPath();
          fx.arc(mx, my, 1.8, 0, Math.PI * 2);
          fx.fill();
        }
      }
    };

    const tick = (now: number) => {
      const s = rt.current;
      if (!s) return;
      const act = activeRef.current ? s.pioneerNode.get(activeRef.current) ?? -1 : -1;
      const held = drag?.moved ? drag.idx : -1;
      const heldNode = held >= 0 ? s.nodes[held] : null;
      let moving = false;

      for (let i = 0; i < s.nodes.length; i++) {
        const n = s.nodes[i];
        let tx = 0;
        let ty = 0;
        if (i === held) {
          n.ox = n.oy = n.vx = n.vy = 0; // follows the pointer exactly
          continue;
        }
        if (heldNode && drag && n.nbr.includes(held)) {
          // Elastic web: neighbours are tugged after the node being dragged
          tx = (heldNode.bx - drag.fromX) * 0.22;
          ty = (heldNode.by - drag.fromY) * 0.22;
          const m = Math.hypot(tx, ty);
          if (m > 40) {
            tx *= 40 / m;
            ty *= 40 / m;
          }
        } else if (n.pioneer >= 0) {
          // Magnetic: pioneers reach for the cursor as it approaches
          if (mouseIn && !drag) {
            const dx = mx - n.bx;
            const dy = my - n.by;
            const d = Math.hypot(dx, dy);
            const isAct = i === act;
            const R = isAct ? 160 : 110;
            if (d < R) {
              const t = 1 - d / R;
              const f = isAct ? 1 : t * t * (3 - 2 * t);
              tx = dx * n.pull * f;
              ty = dy * n.pull * f;
              const m = Math.hypot(tx, ty);
              const cap = isAct ? 24 : 14;
              if (m > cap) {
                tx *= cap / m;
                ty *= cap / m;
              }
            }
          }
        } else {
          // Points drift a little after connected pioneers: organic ripple
          let cnt = 0;
          for (const p of n.nbr) {
            if (s.nodes[p].pioneer < 0) continue;
            tx += s.nodes[p].ox;
            ty += s.nodes[p].oy;
            cnt++;
          }
          if (cnt) {
            tx = (tx / cnt) * 0.3;
            ty = (ty / cnt) * 0.3;
          }
          // ...and lean gently towards the cursor
          if (mouseIn && !drag) {
            const dx = mx - n.bx;
            const dy = my - n.by;
            const d = Math.hypot(dx, dy);
            if (d < CURSOR_REACH) {
              const f = (1 - d / CURSOR_REACH) * 0.12;
              tx += dx * f;
              ty += dy * f;
            }
          }
        }
        // Neither the magnet nor the elastic tug may carry a node onto the copy
        const [sx, sy] = pushOut(n.bx + tx, n.by + ty, s.keepOut);
        tx = sx - n.bx;
        ty = sy - n.by;
        n.vx = n.vx * (1 - n.damp) + (tx - n.ox) * n.k;
        n.vy = n.vy * (1 - n.damp) + (ty - n.oy) * n.k;
        n.ox += n.vx;
        n.oy += n.vy;
        if (Math.abs(n.vx) + Math.abs(n.vy) > 0.01 || Math.abs(tx - n.ox) + Math.abs(ty - n.oy) > 0.05) {
          moving = true;
        }
      }

      if (moving || dirty.current) {
        applyDom();
        drawBase();
        dirty.current = false;
      }
      drawFx(now);
    };

    const loop = (now: number) => {
      if (visible && !document.hidden) tick(now);
      raf = requestAnimationFrame(loop);
    };

    const refresh = () => {
      build();
      applyDom();
      drawBase();
      drawFx(performance.now());
    };

    refresh();
    setReady(true);
    if (!reduce) raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(refresh);
    ro.observe(hero);
    ro.observe(content);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(hero);

    /* ── Pointer: cursor link, hover cursor and dragging ── */
    const local = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };

    const starAt = (x: number, y: number) => {
      const s = rt.current;
      if (!s) return -1;
      let best = -1;
      let bestD = 10;
      s.nodes.forEach((n, i) => {
        if (n.pioneer >= 0) return;
        const d = Math.hypot(n.bx + n.ox - x, n.by + n.oy - y);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      return best;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      [mx, my] = local(e);
      mouseIn = true;
      dirty.current = true;
      if (!drag) hero.classList.toggle("cn-grab", starAt(mx, my) >= 0);
    };
    const onLeave = () => {
      mouseIn = false;
      dirty.current = true;
      hero.classList.remove("cn-grab");
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || drag) return;
      const s = rt.current;
      if (!s) return;
      const [x, y] = local(e);
      const btn = (e.target as Element).closest?.(".cn-btn") as HTMLElement | null;
      let idx = -1;
      let pioneerId: string | null = null;
      if (btn?.dataset.id) {
        pioneerId = btn.dataset.id;
        idx = s.pioneerNode.get(pioneerId) ?? -1;
      } else if (e.pointerType === "mouse") {
        // Points are draggable with a mouse; on touch, the page keeps scrolling
        idx = starAt(x, y);
      }
      if (idx < 0) return;
      const n = s.nodes[idx];
      drag = {
        idx,
        pointerId: e.pointerId,
        startX: x,
        startY: y,
        grabX: x - (n.bx + n.ox),
        grabY: y - (n.by + n.oy),
        fromX: n.bx,
        fromY: n.by,
        moved: false,
        pioneerId,
        pointerType: e.pointerType,
      };
      if (!pioneerId) e.preventDefault(); // no text selection while dragging a point
    };

    const onDragMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const s = rt.current;
      if (!s) return;
      const [x, y] = local(e);
      if (e.pointerType === "mouse") {
        mx = x;
        my = y;
      }
      if (!drag.moved) {
        if (Math.hypot(x - drag.startX, y - drag.startY) < DRAG_THRESHOLD) return;
        drag.moved = true;
        const n = s.nodes[drag.idx];
        n.bx += n.ox;
        n.by += n.oy;
        drag.fromX = n.bx;
        drag.fromY = n.by;
        hero.classList.add("cn-dragging");
        setDragging(true);
      }
      const n = s.nodes[drag.idx];
      const nx = Math.min(Math.max(x - drag.grabX, 10), s.W - 10);
      const ny = Math.min(Math.max(y - drag.grabY, s.navH + 10), s.H - 14);
      [n.bx, n.by] = pushOut(nx, ny, inflate(s.content, 18));
      dirty.current = true;
      if (reduce) {
        applyDom();
        drawBase();
        drawFx(performance.now());
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const s = rt.current;
      const d = drag;
      drag = null;
      if (!d.moved || !s) return;
      const n = s.nodes[d.idx];
      moved.set(d.idx, { fx: n.bx / s.W, fy: n.by / s.H });
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 0);
      hero.classList.remove("cn-dragging");
      setDragging(false);
      // A mouse drop on a pioneer shows her card beside the new position
      if (d.pioneerId && d.pointerType === "mouse") activate(d.pioneerId);
      dirty.current = true;
      if (reduce) {
        drawBase();
        drawFx(performance.now());
      }
    };

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    hero.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    // Reduced motion: no loop, so redraw when the highlighted node or its card changes
    const onActiveChange = () => {
      if (reduce) {
        drawBase();
        drawFx(performance.now());
      }
    };
    hero.addEventListener("cn-active", onActiveChange);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      hero.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onDragMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      hero.removeEventListener("cn-active", onActiveChange);
      hero.classList.remove("cn-grab", "cn-dragging");
    };
  }, [heroRef, contentRef, activate]);

  // Nodes and tags rendered after a layout change need their positions straight away
  useLayoutEffect(() => {
    const s = rt.current;
    if (!s) return;
    s.pioneerNode.forEach((idx, id) => {
      const el = nodeEls.current.get(id);
      const n = s.nodes[idx];
      if (el) el.style.transform = `translate3d(${n.bx + n.ox}px, ${n.by + n.oy}px, 0)`;
    });
    tagEls.current.forEach((el, idx) => {
      const n = s.nodes[idx];
      if (n) el.style.transform = `translate3d(${n.bx + n.ox}px, ${n.by + n.oy}px, 0)`;
    });
  }, [placed, tags]);

  /* ── Close on outside tap / Escape ── */
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".cn-btn")) activate(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") activate(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [activate]);

  /* Warm the cache so photos are there on first hover */
  useEffect(() => {
    const t = window.setTimeout(() => {
      heroPioneers.forEach((p) => {
        const img = new window.Image();
        img.src = p.img;
      });
    }, 1200);
    return () => window.clearTimeout(t);
  }, []);

  /* ── Card placement: right beside its own node, never over the hero copy ── */
  useLayoutEffect(() => {
    const card = cardRef.current;
    const hero = heroRef.current;
    const content = contentRef.current;
    const s = rt.current;
    if (!active || dragging || !card || !hero || !content || !s) {
      cardBox.current = null;
      heroRef.current?.dispatchEvent(new Event("cn-active"));
      return;
    }
    const idx = s.pioneerNode.get(active);
    if (idx === undefined) return;

    const hr = hero.getBoundingClientRect();
    const keep = Array.from(content.children).map((el) => inflate(relRect(el, hr), s.W < 640 ? 8 : 16));
    const n = s.nodes[idx];
    const nx = n.bx;
    const ny = n.by;
    // Fit the card to the free space beside the copy, so it can sit next to its node
    const c = relRect(content, hr);
    const sideRoom = Math.max(c.x, s.W - (c.x + c.w)) - 16 - 12;
    card.style.width = s.W >= 768 && sideRoom >= 272 ? `${Math.min(352, sideRoom)}px` : "";
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const g = 34; // clear of the node and its magnet travel, with room for the leader line
    const minX = 10;
    const maxX = s.W - 10 - cw;
    const minY = s.navH + 8;
    const maxY = s.H - 10 - ch;

    // The node and its label must stay visible
    let nodeZone: Rect = { x: nx - 26, y: ny - 26, w: 52, h: 52 };
    const labelEl = nodeEls.current.get(active)?.querySelector(".cn-label");
    if (labelEl) {
      const l = inflate(relRect(labelEl, hr), 6);
      const x0 = Math.min(nodeZone.x, l.x);
      const y0 = Math.min(nodeZone.y, l.y);
      nodeZone = {
        x: x0,
        y: y0,
        w: Math.max(nodeZone.x + nodeZone.w, l.x + l.w) - x0,
        h: Math.max(nodeZone.y + nodeZone.h, l.y + l.h) - y0,
      };
    }
    const zr = nodeZone.x + nodeZone.w;
    const zb = nodeZone.y + nodeZone.h;

    // Every candidate touches the node's own zone: right, left, below, above,
    // each with three alignments. No docking far away from the node.
    const raw: [number, number][] = [];
    for (const t of [0.5, 0.15, 0.85]) {
      raw.push([zr + g - 20, ny - ch * t]); // right
      raw.push([nodeZone.x - cw - g + 20, ny - ch * t]); // left
    }
    for (const t of [0.5, 0.12, 0.88]) {
      raw.push([nx - cw * t, zb + 6]); // below
      raw.push([nx - cw * t, nodeZone.y - ch - 6]); // above
    }

    // Prefer spots that leave the other pioneers and their names visible too
    const others: Rect[] = [];
    nodeEls.current.forEach((el, id) => {
      if (id === active) return;
      const lab = el.querySelector(".cn-label");
      if (lab) others.push(inflate(relRect(lab, hr), 8));
      const btn = el.querySelector(".cn-btn");
      if (btn) others.push(relRect(btn, hr));
    });

    let best = raw[0];
    let bestScore = Infinity;
    raw.forEach(([x0, y0], i) => {
      const x = Math.min(Math.max(x0, minX), Math.max(minX, maxX));
      const y = Math.min(Math.max(y0, minY), Math.max(minY, maxY));
      const r = { x, y, w: cw, h: ch };
      const dist = Math.hypot(x + cw / 2 - nx, y + ch / 2 - ny);
      let score = i * 0.4 + (Math.abs(x - x0) + Math.abs(y - y0)) * 1.4 + dist * 0.2;
      for (const k of keep) score += overlapArea(r, k) * 20;
      score += overlapArea(r, nodeZone) * 10;
      for (const o of others) score += overlapArea(r, o) * 3;
      if (score < bestScore) {
        bestScore = score;
        best = [x, y];
      }
    });

    // Never cover the copy: if every spot beside the node would, take the nearest clear
    // spot anywhere in the hero (the leader line keeps it tied to its node)
    const hitsCopy = (x: number, y: number) =>
      keep.some((k) => overlapArea({ x, y, w: cw, h: ch }, k) > 0) ||
      overlapArea({ x, y, w: cw, h: ch }, nodeZone) > 0;
    if (hitsCopy(best[0], best[1])) {
      let bestD = Infinity;
      for (let y0 = minY; y0 <= Math.max(minY, maxY); y0 += 12) {
        for (let x0 = minX; x0 <= Math.max(minX, maxX); x0 += 12) {
          if (hitsCopy(x0, y0)) continue;
          let d = Math.hypot(x0 + cw / 2 - nx, y0 + ch / 2 - ny);
          for (const o of others) d += overlapArea({ x: x0, y: y0, w: cw, h: ch }, o) * 0.5;
          if (d < bestD) {
            bestD = d;
            best = [x0, y0];
          }
        }
      }
    }

    const [x, y] = best;
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    cardBox.current = { x, y, w: cw, h: ch };
    // Slide in from the node's side
    const dx = x + cw / 2 - nx;
    const dy = y + ch / 2 - ny;
    const m = Math.hypot(dx, dy) || 1;
    card.style.setProperty("--fx", `${(-dx / m) * 8}px`);
    card.style.setProperty("--fy", `${(-dy / m) * 8}px`);
    hero.dispatchEvent(new Event("cn-active"));
  }, [active, dragging, heroRef, contentRef]);

  const shownPioneer = heroPioneers.find((p) => p.id === shown);
  const shownNo = heroPioneers.findIndex((p) => p.id === shown) + 1;
  const cardOpen = !!active && !dragging;

  return (
    <>
      <canvas ref={canvasRef} className="cn-canvas" aria-hidden="true" />
      <canvas ref={fxRef} className="cn-canvas cn-canvas--fx" aria-hidden="true" />

      <div className={`cn-layer${ready ? " is-ready" : ""}`}>
        {tags.map((t) => (
          <div
            key={`${t.text}-${t.node}`}
            ref={(el) => {
              if (el) tagEls.current.set(t.node, el);
              else tagEls.current.delete(t.node);
            }}
            className="cn-tag"
            data-flip={t.flip ? "" : undefined}
            aria-hidden="true"
          >
            <span className="cn-tag__body">
              <span className="cn-tag__text">{t.text}</span>
              <span className="cn-tag__meta">{t.meta}</span>
            </span>
          </div>
        ))}

        {placed.map((p, i) => {
          const data = heroPioneers.find((d) => d.id === p.id);
          if (!data) return null;
          const isActive = active === p.id;
          return (
            <div
              key={p.id}
              ref={(el) => {
                if (el) nodeEls.current.set(p.id, el);
                else nodeEls.current.delete(p.id);
              }}
              className={`cn-node${isActive ? " is-active" : ""}`}
              data-pulse={p.pulse}
              style={
                {
                  "--s": `${p.size}px`,
                  "--d": `${0.5 + i * 0.09}s`,
                } as React.CSSProperties
              }
            >
              <button
                type="button"
                className="cn-btn"
                data-id={p.id}
                aria-label={`${data.name}, ${data.field}`}
                aria-describedby={isActive ? CARD_ID : undefined}
                onPointerDown={(e) => {
                  pointerType.current = e.pointerType;
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") activate(p.id);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse" && !dragging) deactivateSoon();
                }}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) activate(p.id);
                }}
                onBlur={() => {
                  if (activeRef.current === p.id && pointerType.current !== "touch") activate(null);
                }}
                onClick={() => {
                  if (suppressClick.current) return; // that press was a drag
                  if (pointerType.current === "mouse") activate(p.id);
                  else activate(activeRef.current === p.id ? null : p.id);
                }}
              >
                <span className="cn-glow" />
                <span className="cn-halo" />
                <span className="cn-ring" />
                <span className="cn-core" />
              </button>
              <span className="cn-label" data-align={p.align} data-side={p.side} aria-hidden="true">
                <span className="cn-label__no">{pad2(p.no)}</span>
                {data.label}
              </span>
            </div>
          );
        })}
      </div>

      <div
        ref={cardRef}
        id={CARD_ID}
        role="tooltip"
        className={`cn-card${cardOpen ? " is-open" : ""}`}
        aria-hidden={!cardOpen}
      >
        {shownPioneer && (
          <div className="cn-card__inner" key={shownPioneer.id}>
            <div className="cn-card__photo">
              <Image
                src={shownPioneer.img}
                alt={`Portrait of ${shownPioneer.name}`}
                width={72}
                height={90}
                loading="eager"
                unoptimized
              />
            </div>
            <div className="cn-card__body">
              <span className="cn-card__meta">
                <span className="cn-card__no">N°{pad2(shownNo)}</span>
                <span className="cn-card__sep" aria-hidden="true" />
                <span className="cn-card__field">{shownPioneer.field}</span>
              </span>
              <span className="cn-card__name">{shownPioneer.name}</span>
              <span className="cn-card__line">{shownPioneer.line}</span>
              {shownPioneer.credit && <span className="cn-card__credit">{shownPioneer.credit}</span>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
