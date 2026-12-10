"use client";

import { useEffect, useRef } from "react";
import { startFrameTask, stopFrameTask } from "@/lib/frameLoop";
import {
  STARGAZER_LENS,
  STARGAZER_MOUNT,
  STARGAZER_MOVING_PATH,
  STARGAZER_PIVOT,
  STARGAZER_STATIC_PATH,
} from "./heroStargazerPath";

/** Figure viewBox in the traced artwork's pixel space, extended below for the ground knoll */
const VB_X = 70;
const VB_Y = 0;
const VB_W = 860;
const VB_H = 1180;

/** Beam geometry in the lens's local frame (x along the barrel, 0 = lens), before scaling */
const BEAM_SCALE = 3.1;
const BEAM_REACH = 170;
function beamPoints(end: number, halfW: number, lensHalf: number) {
  return `0,-${lensHalf} ${end},-${halfW} ${end},${halfW} 0,${lensHalf}`;
}
const BEAM_OUTER_POINTS = beamPoints(Math.round(BEAM_REACH * 1.18), 44, 6.2);
const BEAM_INNER_POINTS = beamPoints(BEAM_REACH, 24, 4.8);
const BEAM_CORE_POINTS = beamPoints(Math.round(BEAM_REACH * 0.72), 10, 2.8);

/** The hill colour she stands on (top stop of the overlook ridge in HeroHorizonScene) */
const HILL = "#211b3f";

/**
 * How far the barrel may turn from rest (degrees; negative = up). The artwork's arms are
 * drawn, not jointed, so the range stays within what the fists can follow believably:
 * from steeply up into the sky to just above the horizon.
 */
const AIM_UP = -13;
const AIM_DOWN = 6;
/** Follow speed (per second) of the exponential ease toward the cursor */
const AIM_EASE = 7;

const PIVOT = STARGAZER_PIVOT;
const MOUNT = STARGAZER_MOUNT;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/**
 * The stargazer: the traced girl-and-telescope silhouette, filled with the colour of
 * the hill beneath her so she reads as part of the landscape, then lit by the scene:
 * - a hairline of cool lilac moonlight on the edges that face the moon (upper right)
 * - a warm glint in the objective lens, which the beam projects from
 * - a faint pool of light on the ground at her feet and the tripod
 *
 * On mouse devices the telescope aims toward the cursor: the barrel, her fists, the beam
 * and the glint turn together around her eye, and the mount post stretches to keep the
 * barrel seated on the tripod. One rim-light filter covers the whole figure, so the cut
 * between the moving and still parts never shows. Frames run only while it is moving.
 */
export function HeroTelescopeFigure() {
  const lensTransform = `translate(${STARGAZER_LENS.x} ${STARGAZER_LENS.y}) rotate(${STARGAZER_LENS.angle})`;
  const svgRef = useRef<SVGSVGElement | null>(null);
  const barrelRef = useRef<SVGGElement | null>(null);
  const beamTurnRef = useRef<SVGGElement | null>(null);
  const glintTurnRef = useRef<SVGGElement | null>(null);
  const postRef = useRef<SVGRectElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reducedMotion || !finePointer) return;

    let current = 0;
    let target = 0;
    let lastTime = 0;
    let running = false;
    let visible = true;

    const apply = (deg: number) => {
      const turn = `rotate(${deg.toFixed(2)} ${PIVOT.x} ${PIVOT.y})`;
      barrelRef.current?.setAttribute("transform", turn);
      beamTurnRef.current?.setAttribute("transform", turn);
      glintTurnRef.current?.setAttribute("transform", turn);

      // Keep the mount knob seated: stretch the post from the tripod head up to the
      // knob's new centre
      const rad = (deg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const kx = PIVOT.x + (MOUNT.x - PIVOT.x) * cos - (MOUNT.y - PIVOT.y) * sin;
      const ky = PIVOT.y + (MOUNT.x - PIVOT.x) * sin + (MOUNT.y - PIVOT.y) * cos;
      const post = postRef.current;
      if (post) {
        post.setAttribute("x", (kx - MOUNT.postW / 2).toFixed(1));
        post.setAttribute("y", ky.toFixed(1));
        post.setAttribute("height", Math.max(0, MOUNT.headY - ky).toFixed(1));
      }
    };

    const step = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      current += (target - current) * (1 - Math.exp(-dt * AIM_EASE));
      if (Math.abs(target - current) < 0.02) {
        current = target;
        running = false;
        lastTime = 0;
        stopFrameTask(step);
      }
      apply(current);
    };

    const wake = () => {
      if (running || !visible) return;
      running = true;
      startFrameTask(step);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !visible) return;
      const m = svg.getScreenCTM();
      if (!m) return;
      // Her eye in screen space; aim along the line from it to the cursor
      const ox = m.a * PIVOT.x + m.c * PIVOT.y + m.e;
      const oy = m.b * PIVOT.x + m.d * PIVOT.y + m.f;
      const dx = e.clientX - ox;
      const dy = e.clientY - oy;
      // Behind her: look as high as she can rather than swinging backwards
      const aim = dx < 8 ? -90 : (Math.atan2(dy, dx) * 180) / Math.PI;
      target = clamp(aim - STARGAZER_LENS.angle, AIM_UP, AIM_DOWN);
      wake();
    };

    // Cursor leaves the window: settle back to rest
    const onPointerOut = (e: PointerEvent) => {
      if (e.relatedTarget) return;
      target = 0;
      wake();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        running = false;
        lastTime = 0;
        stopFrameTask(step);
      } else if (current !== target) {
        wake();
      }
    });
    observer.observe(svg);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut);
    return () => {
      stopFrameTask(step);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
    };
  }, []);

  return (
    <div className="hero-dawn__figure">
      <svg
        ref={svgRef}
        viewBox={`${VB_X} ${VB_Y} ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMax meet"
        fill="none"
      >
        <defs>
          {/* Ground knoll: the overlook hill rising under her boots and the tripod */}
          <linearGradient id="figureGround" x1="0" y1="1050" x2="0" y2="1180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={HILL} stopOpacity="1" />
            <stop offset="100%" stopColor={HILL} stopOpacity="1" />
          </linearGradient>

          {/* Body: the hill colour, a touch lighter where the sky falls on her head and the
              telescope, settling into the exact hill colour at her boots */}
          <linearGradient id="figureFill" x1="0" y1="0" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#251e45" />
            <stop offset="50%" stopColor={HILL} />
            <stop offset="100%" stopColor={HILL} />
          </linearGradient>

          {/* Region reaches well above the artwork so the barrel is never clipped when it
              aims up. Moonlit rim. The light comes from the upper right, so a pixel is lit when its
              neighbour toward the moon is empty sky: alpha OUT (alpha shifted away from the
              light). A crisp hairline plus a broader, fainter sheen for volume. */}
          <filter
            id="figureRimLight"
            filterUnits="userSpaceOnUse"
            x={VB_X - 10}
            y={VB_Y - 220}
            width={VB_W + 20}
            height={VB_H + 230}
            colorInterpolationFilters="sRGB"
          >
            <feOffset in="SourceAlpha" dx="-3.5" dy="5" result="towardLight" />
            <feComposite in="SourceAlpha" in2="towardLight" operator="out" result="edge" />
            <feGaussianBlur in="edge" stdDeviation="1.4" result="edgeSoft" />
            <feComposite in="edgeSoft" in2="SourceAlpha" operator="in" result="edgeInside" />
            <feFlood floodColor="#d8ccff" floodOpacity="0.95" />
            <feComposite in2="edgeInside" operator="in" result="rim" />

            <feMorphology in="SourceAlpha" operator="erode" radius="2" result="core" />
            <feOffset in="core" dx="-14" dy="20" result="coreShifted" />
            <feComposite in="core" in2="coreShifted" operator="out" result="sheenEdge" />
            <feGaussianBlur in="sheenEdge" stdDeviation="6" result="sheenSoft" />
            <feComposite in="sheenSoft" in2="SourceAlpha" operator="in" result="sheenInside" />
            <feFlood floodColor="#a996e6" floodOpacity="0.1" />
            <feComposite in2="sheenInside" operator="in" result="sheen" />

            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="sheen" />
              <feMergeNode in="rim" />
            </feMerge>
          </filter>

          {/* Pool of light on the ground */}
          <radialGradient id="groundPool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e6dcff" stopOpacity="0.3" />
            <stop offset="45%" stopColor="#c9b8f4" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#c9b8f4" stopOpacity="0" />
          </radialGradient>
          <filter id="groundPoolBlur" x="-30%" y="-150%" width="160%" height="400%">
            <feGaussianBlur stdDeviation="18" />
          </filter>

          {/* Beam */}
          <linearGradient id="beamOuterGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#fff4ea" stopOpacity="0.28" />
            <stop offset="20%" stopColor="#f0dcf7" stopOpacity="0.18" />
            <stop offset="58%" stopColor="#cbbcf5" stopOpacity="0.08" />
            <stop offset="86%" stopColor="#b8acef" stopOpacity="0.025" />
            <stop offset="100%" stopColor="#b8acef" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beamInnerGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#fffaf2" stopOpacity="0.46" />
            <stop offset="22%" stopColor="#f8eaff" stopOpacity="0.28" />
            <stop offset="62%" stopColor="#dcd2ff" stopOpacity="0.12" />
            <stop offset="88%" stopColor="#cbbff8" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#cbbff8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beamCoreGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="34%" stopColor="#fff3ea" stopOpacity="0.18" />
            <stop offset="76%" stopColor="#e5dcff" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#e5dcff" stopOpacity="0" />
          </linearGradient>
          <filter id="beamSoftBlur" x="-10%" y="-80%" width="130%" height="260%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
          <filter id="beamCoreBlur" x="-10%" y="-60%" width="130%" height="220%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>

          {/* Warm glint in the objective lens */}
          <radialGradient id="lensGlint" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff6e2" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#ffd9a0" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#f6b875" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground knoll under her boots and the tripod, merging into the overlook hill */}
        <path
          d="M-160 1150 C 0 1110, 180 1066, 420 1060 C 640 1055, 860 1068, 1020 1110 C 1080 1126, 1140 1146, 1200 1170 L 1200 1180 L -160 1180 Z"
          fill="url(#figureGround)"
        />

        {/* Pool of light at her feet and the tripod */}
        <ellipse
          className="hero-dawn__pool"
          cx="560"
          cy="1066"
          rx="420"
          ry="46"
          fill="url(#groundPool)"
          filter="url(#groundPoolBlur)"
        />

        {/* Beam from the objective lens, along the barrel */}
        <g ref={beamTurnRef}>
          <g transform={`${lensTransform} scale(${BEAM_SCALE})`} className="hero-dawn__beam">
            <polygon points={BEAM_OUTER_POINTS} fill="url(#beamOuterGrad)" filter="url(#beamSoftBlur)" />
            <polygon points={BEAM_INNER_POINTS} fill="url(#beamInnerGrad)" filter="url(#beamCoreBlur)" />
            <polygon points={BEAM_CORE_POINTS} fill="url(#beamCoreGrad)" filter="url(#beamCoreBlur)" />
          </g>
        </g>

        {/* The stargazer, in the hill's colour, rim-lit by the moon. One filter over the
            whole group, so the joins between the still and turning parts never show. */}
        <g fill="url(#figureFill)" fillRule="evenodd" filter="url(#figureRimLight)">
          {/* Mount post: stretches from the tripod head up to the turning knob */}
          <rect
            ref={postRef}
            x={MOUNT.x - MOUNT.postW / 2}
            y={MOUNT.y}
            width={MOUNT.postW}
            height={MOUNT.headY - MOUNT.y}
          />
          <path d={STARGAZER_STATIC_PATH} />
          <g ref={barrelRef}>
            <path d={STARGAZER_MOVING_PATH} />
          </g>
        </g>

        {/* Warm glint where the light leaves the lens */}
        <g ref={glintTurnRef}>
          <g transform={lensTransform} className="hero-dawn__glint">
            <ellipse cx="0" cy="0" rx="13" ry="38" fill="url(#lensGlint)" />
            <ellipse cx="2" cy="-6" rx="3.2" ry="9" fill="#fffaf0" fillOpacity="0.85" />
          </g>
        </g>
      </svg>
    </div>
  );
}
