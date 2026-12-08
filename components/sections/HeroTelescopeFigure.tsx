"use client";

import { useEffect, useRef } from "react";

const VIEWBOX_W = 260;
const VIEWBOX_H = 380;
const PIVOT_X = 125;
const PIVOT_Y = 56.5;
const LENS_X = 83;

/**
 * Strict forward-only single-axis rotation limits (degrees; 0° = straight right, -90° = straight up).
 * - MIN_ANGLE_DEG (-66°): steepest allowed upward-forward sky angle (24° ahead of vertical — never behind her)
 * - MAX_ANGLE_DEG (-10°): shallowest rightward sky angle (safely above the horizon)
 */
const MIN_ANGLE_DEG = -66;
const MAX_ANGLE_DEG = -10;
const DEFAULT_ANGLE_DEG = -32;

const MIN_BEAM_REACH = 320;
const MAX_BEAM_REACH = 1850;
const DEFAULT_BEAM_REACH = 980;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function HeroTelescopeFigure() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const telescopeGroupRef = useRef<SVGGElement | null>(null);
  const headGroupRef = useRef<SVGGElement | null>(null);
  const mountStrutRef = useRef<SVGLineElement | null>(null);
  const mountCradleRef = useRef<SVGCircleElement | null>(null);
  const eyeHandRef = useRef<SVGPathElement | null>(null);
  const beamOuterRef = useRef<SVGPolygonElement | null>(null);
  const beamInnerRef = useRef<SVGPolygonElement | null>(null);
  const beamCoreRef = useRef<SVGPolygonElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const svg = svgRef.current;
    if (!container || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let currentAngle = DEFAULT_ANGLE_DEG;
    let targetAngle = DEFAULT_ANGLE_DEG;
    let currentReach = DEFAULT_BEAM_REACH;
    let targetReach = DEFAULT_BEAM_REACH;
    let hasUserInteracted = false;
    let lastTouchTime = 0;
    let isVisible = true;
    let rafId = 0;

    const applyGeometry = (deg: number, reachSvg: number) => {
      const clampedAngle = clamp(deg, MIN_ANGLE_DEG, MAX_ANGLE_DEG);
      const clampedReach = clamp(reachSvg, MIN_BEAM_REACH, MAX_BEAM_REACH);
      const rad = (clampedAngle * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);

      if (telescopeGroupRef.current) {
        telescopeGroupRef.current.setAttribute(
          "transform",
          `translate(${PIVOT_X} ${PIVOT_Y}) rotate(${clampedAngle.toFixed(2)})`
        );
      }

      // Dynamically size the volumetric beam cones so the beam endpoint smoothly
      // reaches the cursor position while preserving natural optical divergence & fade
      const innerEnd = clampedReach;
      const outerEnd = Math.min(MAX_BEAM_REACH * 1.18, clampedReach * 1.18);
      const coreEnd = Math.max(220, clampedReach * 0.78);

      const outerHalfW = Math.max(46, (outerEnd - LENS_X) * 0.165);
      const innerHalfW = Math.max(24, (innerEnd - LENS_X) * 0.095);
      const coreHalfW = Math.max(10, (coreEnd - LENS_X) * 0.044);

      if (beamOuterRef.current) {
        beamOuterRef.current.setAttribute(
          "points",
          `${LENS_X},-6.2 ${outerEnd.toFixed(1)},-${outerHalfW.toFixed(1)} ${outerEnd.toFixed(1)},${outerHalfW.toFixed(1)} ${LENS_X},6.2`
        );
      }
      if (beamInnerRef.current) {
        beamInnerRef.current.setAttribute(
          "points",
          `${LENS_X},-4.8 ${innerEnd.toFixed(1)},-${innerHalfW.toFixed(1)} ${innerEnd.toFixed(1)},${innerHalfW.toFixed(1)} ${LENS_X},4.8`
        );
      }
      if (beamCoreRef.current) {
        beamCoreRef.current.setAttribute(
          "points",
          `${LENS_X},-2.8 ${coreEnd.toFixed(1)},-${coreHalfW.toFixed(1)} ${coreEnd.toFixed(1)},${coreHalfW.toFixed(1)} ${LENS_X},2.8`
        );
      }

      // Subtle coupled head nod so her eye remains naturally aligned with the eyepiece
      if (headGroupRef.current) {
        const headTilt = (clampedAngle - DEFAULT_ANGLE_DEG) * 0.22;
        headGroupRef.current.setAttribute("transform", `rotate(${headTilt.toFixed(2)} 103 77)`);
      }

      // Keep the tripod mount strut physically connected to the underside saddle of the barrel
      const saddleDist = 37;
      const saddleDrop = 4.5;
      const sx = PIVOT_X + saddleDist * cosA - saddleDrop * sinA;
      const sy = PIVOT_Y + saddleDist * sinA + saddleDrop * cosA;

      if (mountStrutRef.current) {
        mountStrutRef.current.setAttribute("x2", sx.toFixed(1));
        mountStrutRef.current.setAttribute("y2", sy.toFixed(1));
      }
      if (mountCradleRef.current) {
        mountCradleRef.current.setAttribute("cx", sx.toFixed(1));
        mountCradleRef.current.setAttribute("cy", sy.toFixed(1));
      }

      // Keep her raised right hand smoothly cradling the eyepiece focuser collar
      const handDist = 14;
      const handDrop = 4.2;
      const hx = PIVOT_X + handDist * cosA - handDrop * sinA;
      const hy = PIVOT_Y + handDist * sinA + handDrop * cosA;
      if (eyeHandRef.current) {
        eyeHandRef.current.setAttribute(
          "d",
          `M106 97 Q 127 100, 138 92 Q 141 75, ${hx.toFixed(1)} ${hy.toFixed(1)}`
        );
      }

      container.dataset.telescopeAngle = clampedAngle.toFixed(1);
      container.dataset.beamReach = clampedReach.toFixed(0);
    };

    /** Exact screen-space telescope pivot & uniform scale for preserveAspectRatio="xMidYMax meet" */
    const getOriginMetrics = () => {
      const rect = svg.getBoundingClientRect();
      const scale = Math.max(0.001, Math.min(rect.width / VIEWBOX_W, rect.height / VIEWBOX_H));
      const svgLeft = rect.left + (rect.width - VIEWBOX_W * scale) / 2;
      const svgTop = rect.top + (rect.height - VIEWBOX_H * scale);
      return {
        originX: svgLeft + PIVOT_X * scale,
        originY: svgTop + PIVOT_Y * scale,
        scale,
      };
    };

    /**
     * Accurate cursor tracking relative to the telescope's real screen origin:
     * - Computes exact direction vector (dx, dy) from telescope origin to cursor.
     * - Enforces strict forward-only single-axis rotation limits [-66°, -10°].
     * - Never rotates behind the girl (clamps at -66° whenever cursor is behind her).
     * - Scales beam reach smoothly so the beam endpoint reaches the cursor position.
     */
    const updateTargetFromCursor = (clientX: number, clientY: number) => {
      const { originX, originY, scale } = getOriginMetrics();
      const dx = clientX - originX;
      const dy = clientY - originY;

      // Cursor is at or behind the girl: strictly clamp at max forward-upward limit
      if (dx <= 0) {
        targetAngle = MIN_ANGLE_DEG;
        const skyDistSvg = Math.hypot(0, Math.min(dy, -180)) / scale;
        targetReach = clamp(skyDistSvg + 140, 560, 1150);
        return;
      }

      // If cursor is in the sky above the telescope horizon, aim accurately through (clientX, clientY).
      // If cursor dips below the horizon line, keep elevation safely in the sky so horizontal sweeping stays smooth.
      const minSkyRise = Math.max(85, window.innerHeight * 0.14);
      const effectiveDy = dy < -40 ? dy : -minSkyRise;

      const rawDeg = (Math.atan2(effectiveDy, dx) * 180) / Math.PI;
      const clampedDeg = clamp(rawDeg, MIN_ANGLE_DEG, MAX_ANGLE_DEG);
      targetAngle = clampedDeg;

      // Project exact cursor distance onto the clamped beam ray so the beam reaches the cursor cleanly
      const clampedRad = (clampedDeg * Math.PI) / 180;
      const projDistPx = dx * Math.cos(clampedRad) + effectiveDy * Math.sin(clampedRad);
      const cursorDistSvg = projDistPx / scale;
      // Add a soft fade margin past the cursor so the beam reaches the cursor brightly and fades beyond it
      targetReach = clamp(cursorDistSvg + 120, MIN_BEAM_REACH, MAX_BEAM_REACH);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      if (e.pointerType === "touch") {
        lastTouchTime = performance.now();
      }
      hasUserInteracted = true;
      updateTargetFromCursor(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      if (e.pointerType === "touch") {
        lastTouchTime = performance.now();
        hasUserInteracted = true;
        updateTargetFromCursor(e.clientX, e.clientY);
      }
    };

    applyGeometry(DEFAULT_ANGLE_DEG, DEFAULT_BEAM_REACH);

    if (reducedMotion) {
      return;
    }

    let lastTime = performance.now();
    const startTime = lastTime;

    const tick = (now: number) => {
      if (!isVisible) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // On touch/mobile devices, gently scan across the visible sky when idle
      if (isCoarsePointer && (!hasUserInteracted || now - lastTouchTime > 5000)) {
        const elapsed = (now - startTime) / 1000;
        targetAngle = clamp(-35 + Math.sin(elapsed * 0.42) * 14, MIN_ANGLE_DEG, MAX_ANGLE_DEG);
        targetReach = 860 + Math.cos(elapsed * 0.42) * 110;
      }

      // Soft exponential damping for fluid, natural optical motion
      const ease = 1 - Math.exp(-dt * 8.2);
      currentAngle += (targetAngle - currentAngle) * ease;
      currentReach += (targetReach - currentReach) * ease;
      applyGeometry(currentAngle, currentReach);

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      if (isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else window.cancelAnimationFrame(rafId);
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(container);

    const onVisibility = () => {
      if (document.hidden) window.cancelAnimationFrame(rafId);
      else startLoop();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="hero-dawn__figure"
      data-telescope-angle={DEFAULT_ANGLE_DEG}
      data-beam-reach={DEFAULT_BEAM_REACH}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
        preserveAspectRatio="xMidYMax meet"
        fill="none"
      >
        <defs>
          {/* Grounding ridge knoll blending seamlessly with the hill directly beneath her */}
          <linearGradient id="figureGround" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#121024" stopOpacity="0.98" />
            <stop offset="55%" stopColor="#261f40" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#4c3a62" stopOpacity="0" />
          </linearGradient>

          {/* Outer atmospheric scatter beam */}
          <linearGradient id="beamOuterGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#fff4ea" stopOpacity="0.28" />
            <stop offset="20%" stopColor="#f0dcf7" stopOpacity="0.18" />
            <stop offset="58%" stopColor="#cbbcf5" stopOpacity="0.08" />
            <stop offset="86%" stopColor="#b8acef" stopOpacity="0.025" />
            <stop offset="100%" stopColor="#b8acef" stopOpacity="0" />
          </linearGradient>

          {/* Focused inner volumetric light cone reaching the cursor */}
          <linearGradient id="beamInnerGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#fffaf2" stopOpacity="0.46" />
            <stop offset="22%" stopColor="#f8eaff" stopOpacity="0.28" />
            <stop offset="62%" stopColor="#dcd2ff" stopOpacity="0.12" />
            <stop offset="88%" stopColor="#cbbff8" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#cbbff8" stopOpacity="0" />
          </linearGradient>

          {/* Soft optical axis core near the objective lens */}
          <linearGradient id="beamCoreGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="34%" stopColor="#fff3ea" stopOpacity="0.18" />
            <stop offset="76%" stopColor="#e5dcff" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#e5dcff" stopOpacity="0" />
          </linearGradient>

          {/* Subtle feathering filters for natural volumetric light projection */}
          <filter id="beamSoftBlur" x="-10%" y="-80%" width="130%" height="260%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
          <filter id="beamCoreBlur" x="-10%" y="-60%" width="130%" height="220%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <filter id="lensGlowBlur" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
        </defs>

        {/* Grounding dark overlook knoll directly beneath her boots & tripod legs */}
        <path
          d="M8 342 C 58 330, 120 328, 174 334 C 210 338, 236 346, 256 355 L 256 380 L 8 380 Z"
          fill="url(#figureGround)"
        />

        {/* ── INTERACTIVE TELESCOPE & PERFECTLY ALIGNED VOLUMETRIC LIGHT BEAM ── */}
        <g
          ref={telescopeGroupRef}
          transform={`translate(${PIVOT_X} ${PIVOT_Y}) rotate(${DEFAULT_ANGLE_DEG})`}
        >
          {/* Volumetric light beam projecting directly from objective lens opening (x = 83) */}
          <g className="hero-dawn__beam">
            <polygon
              ref={beamOuterRef}
              points="83,-6.2 1156,-177 1156,177 83,6.2"
              fill="url(#beamOuterGrad)"
              filter="url(#beamSoftBlur)"
            />
            <polygon
              ref={beamInnerRef}
              points="83,-4.8 980,-85 980,85 83,4.8"
              fill="url(#beamInnerGrad)"
              filter="url(#beamCoreBlur)"
            />
            <polygon
              ref={beamCoreRef}
              points="83,-2.8 764,-30 764,30 83,2.8"
              fill="url(#beamCoreGrad)"
              filter="url(#beamCoreBlur)"
            />
            <ellipse
              cx="84"
              cy="0"
              rx="4.2"
              ry="7"
              fill="#fff8ee"
              fillOpacity="0.64"
              filter="url(#lensGlowBlur)"
            />
          </g>

          {/* Clean matte-black refractor telescope silhouette (proportionate to figure) */}
          <g fill="#05050a">
            <path d="M-1,-2.2 L7,-2.7 L7,2.7 L-1,2.2 Z" />
            <rect x="7" y="-2.2" width="15" height="4.4" rx="0.6" />
            <circle cx="15" cy="3.6" r="1.7" />
            <rect x="21" y="-3.3" width="3.5" height="6.6" rx="0.5" />
            <path d="M24,-3.1 L68,-5.1 L68,5.1 L24,3.1 Z" />
            <rect x="35" y="-4.6" width="5.5" height="9.2" rx="0.8" />
            {/* Classic finderscope on top of the main optical barrel */}
            <path d="M35,-4.4 L37,-8.6 L39.2,-8.6 L37.6,-4.4 Z" />
            <path d="M47,-4.7 L48.5,-8.8 L50.6,-8.8 L49.4,-4.7 Z" />
            <path d="M32,-9.6 L53,-10.2 L53,-7.7 L32,-8.1 Z" />
            <rect x="67" y="-5.9" width="3" height="11.8" rx="0.6" />
            <path d="M69.5,-5.8 L84,-6.8 L84,6.8 L69.5,5.8 Z" />
          </g>
        </g>

        {/* ── SLEEK MATTE-BLACK ASTRONOMICAL TRIPOD ── */}
        <g stroke="#05050a" strokeLinecap="round" strokeLinejoin="round">
          <line
            ref={mountStrutRef}
            x1="158"
            y1="106"
            x2="158.6"
            y2="40.5"
            strokeWidth="3.6"
          />
          <circle ref={mountCradleRef} cx="158.6" cy="40.5" r="3.4" fill="#05050a" stroke="none" />
          <rect x="152" y="103" width="12" height="9" rx="2.5" fill="#05050a" stroke="none" />
          <line x1="155" y1="111" x2="127" y2="338" strokeWidth="3.2" />
          <line x1="158" y1="111" x2="161" y2="338" strokeWidth="2.6" />
          <line x1="161" y1="111" x2="195" y2="339" strokeWidth="3.2" />
          <line x1="143" y1="214" x2="177" y2="214" strokeWidth="1.8" />
        </g>

        {/* ── PURE-BLACK CLEAN FEMALE ENGINEER SILHOUETTE ── */}
        <g fill="#05050a">
          <g ref={headGroupRef}>
            <path d="M97 46 C 107 43, 117 46, 122 52 C 124 54.5, 125.5 56.5, 126.5 58.5 L 128.5 61 C 128.8 62.2, 127.6 63.3, 126 63.8 L 125.2 65.5 C 125.8 67, 125.4 68.5, 124 69.5 C 124 71.5, 123 73.2, 121 74.5 C 118 76.5, 114.5 78, 111.5 79.5 L 111 91 L 90 89 L 92.5 77 C 87.5 74.5, 83.5 70, 82.2 64.5 C 80.8 56.5, 86.5 49, 97 46 Z" />
            <path d="M83.5 64.5 C 76.5 65.5, 70.5 69.5, 66.5 75.5 C 62.5 81.5, 61.5 89.5, 64.5 97.5 C 66.5 102.5, 70.5 105.5, 72.5 103.5 C 73.5 100.5, 72.5 95.5, 74.5 90.5 C 76.5 85.5, 80.5 82.5, 85.5 79.5 C 87.5 75.5, 86.5 68.5, 83.5 64.5 Z" />
            <path d="M66.5 77.5 C 60.5 82.5, 55.5 87.5, 51.5 92.5 C 56.5 89.5, 61.5 85.5, 66.5 82.5 Z" />
            <path d="M64.5 90.5 C 59.5 96.5, 55.5 101.5, 52.5 106.5 C 57.5 102.5, 61.5 98.5, 66.5 94.5 Z" />
          </g>

          <path d="M88 87 C 96 85, 108 87, 115 91 C 120 94, 123 99, 123 107 C 123 116, 121 126, 119 136 C 117 144, 116 151, 118 160 C 121 178, 125 205, 128 249 C 115 254, 100 257, 84 257 C 73 257, 64 255, 57 252 C 62 215, 67 185, 72 163 C 74 153, 74 145, 72 135 C 70 123, 72 107, 77 97 C 80 92, 84 89, 88 87 Z" />

          {/* Far / left arm steadying the front tripod leg */}
          <path
            d="M110 100 Q 123 128, 128 140 Q 137 148, 150.5 148"
            fill="none"
            stroke="#05050a"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Near / right arm raised gracefully to steady the eyepiece at eye level */}
          <path
            ref={eyeHandRef}
            d="M106 97 Q 127 100, 138 92 Q 141 75, 139.1 52.6"
            fill="none"
            stroke="#05050a"
            strokeWidth="6.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path d="M74 252 L 94 253 C 93 277, 92 304, 91 333 L 95 339 L 75 340 C 75 336, 77 332, 78 327 C 77 302, 75 277, 74 252 Z" />
          <path d="M99 252 L 118 249 C 120 275, 122 303, 123 331 L 134 337 C 134 339.5, 130 340.5, 124 340.5 L 110 340 C 109 336, 110 332, 111 327 C 108 302, 103 277, 99 252 Z" />
        </g>
      </svg>
    </div>
  );
}
