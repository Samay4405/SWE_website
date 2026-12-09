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

/** Opening flashlight sweep timing (seconds) */
const INTRO_DELAY = 0.5;
const INTRO_SWEEP = 1.8;
const INTRO_SETTLE = 1.2;
const INTRO_START_ANGLE = -14;
/** After the sweep, rest briefly before handing control back to the cursor */
const REST_HOLD_MS = 1100;
const REPLAY_COOLDOWN_MS = 1500;

/** Her two arms: shoulder anchor, segment length (upper arm = forearm), and where the hand
 *  grips the barrel (distance along it from the eyepiece pivot, and drop to its underside). */
const NEAR_ARM = { sx: 110, sy: 89, seg: 24, grip: 10, drop: 4 };
const FAR_ARM = { sx: 103.5, sy: 88, seg: 28, grip: 22, drop: 4 };

/**
 * Two-segment arm from shoulder to hand. When the hand is within reach the elbow bends
 * down and forward (perpendicular to the shoulder→hand line); otherwise the arm is straight.
 */
function armPath(sx: number, sy: number, hx: number, hy: number, seg: number) {
  const dx = hx - sx;
  const dy = hy - sy;
  const d = Math.hypot(dx, dy);
  if (d >= seg * 2 * 0.999) {
    return `M${sx} ${sy} L${hx.toFixed(1)} ${hy.toFixed(1)}`;
  }
  const bend = Math.sqrt(seg * seg - (d / 2) * (d / 2));
  const ex = (sx + hx) / 2 + (-dy / d) * bend;
  const ey = (sy + hy) / 2 + (dx / d) * bend;
  return `M${sx} ${sy} L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}`;
}

/** Arm geometry for a given telescope angle (shared by first paint and live updates) */
function armPose(arm: typeof NEAR_ARM, deg: number) {
  const rad = (deg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const hx = PIVOT_X + arm.grip * cosA - arm.drop * sinA;
  const hy = PIVOT_Y + arm.grip * sinA + arm.drop * cosA;
  return { d: armPath(arm.sx, arm.sy, hx, hy, arm.seg), cx: +hx.toFixed(1), cy: +hy.toFixed(1) };
}

const INITIAL_NEAR = armPose(NEAR_ARM, DEFAULT_ANGLE_DEG);
const INITIAL_FAR = armPose(FAR_ARM, DEFAULT_ANGLE_DEG);

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutSine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function HeroTelescopeFigure() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const telescopeGroupRef = useRef<SVGGElement | null>(null);
  const headGroupRef = useRef<SVGGElement | null>(null);
  const mountStrutRef = useRef<SVGLineElement | null>(null);
  const mountCradleRef = useRef<SVGCircleElement | null>(null);
  const nearArmRef = useRef<SVGPathElement | null>(null);
  const farArmRef = useRef<SVGPathElement | null>(null);
  const nearHandRef = useRef<SVGCircleElement | null>(null);
  const farHandRef = useRef<SVGCircleElement | null>(null);
  const beamOuterRef = useRef<SVGPolygonElement | null>(null);
  const beamInnerRef = useRef<SVGPolygonElement | null>(null);
  const beamCoreRef = useRef<SVGPolygonElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const svg = svgRef.current;
    if (!container || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let currentAngle = INTRO_START_ANGLE;
    let currentReach = MIN_BEAM_REACH;
    let pointerAngle = DEFAULT_ANGLE_DEG;
    let pointerReach = DEFAULT_BEAM_REACH;
    let hasUserInteracted = false;
    let lastTouchTime = 0;
    let isVisible = true;
    let rafId = 0;
    let wakeTimer = 0;

    // Flashlight sweep state
    let playing = !reducedMotion;
    let introStart = performance.now();
    let introFrom = INTRO_START_ANGLE;
    let introPeak = -60;
    let introFromReach = MIN_BEAM_REACH;
    let holdUntil = 0;
    let lastReplayEnd = 0;
    let pointerInsideFigure = false;

    const applyGeometry = (deg: number, reachSvg: number) => {
      const clampedAngle = clamp(deg, MIN_ANGLE_DEG, MAX_ANGLE_DEG);
      const clampedReach = clamp(reachSvg, MIN_BEAM_REACH, MAX_BEAM_REACH);
      const rad = (clampedAngle * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);

      if (telescopeGroupRef.current) {
        telescopeGroupRef.current.setAttribute(
          "transform",
          `translate(${PIVOT_X} ${PIVOT_Y}) rotate(${clampedAngle.toFixed(2)})`,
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
          `${LENS_X},-6.2 ${outerEnd.toFixed(1)},-${outerHalfW.toFixed(1)} ${outerEnd.toFixed(1)},${outerHalfW.toFixed(1)} ${LENS_X},6.2`,
        );
      }
      if (beamInnerRef.current) {
        beamInnerRef.current.setAttribute(
          "points",
          `${LENS_X},-4.8 ${innerEnd.toFixed(1)},-${innerHalfW.toFixed(1)} ${innerEnd.toFixed(1)},${innerHalfW.toFixed(1)} ${LENS_X},4.8`,
        );
      }
      if (beamCoreRef.current) {
        beamCoreRef.current.setAttribute(
          "points",
          `${LENS_X},-2.8 ${coreEnd.toFixed(1)},-${coreHalfW.toFixed(1)} ${coreEnd.toFixed(1)},${coreHalfW.toFixed(1)} ${LENS_X},2.8`,
        );
      }

      // Subtle coupled head nod so her eye remains naturally aligned with the eyepiece
      if (headGroupRef.current) {
        const headTilt = (clampedAngle - DEFAULT_ANGLE_DEG) * 0.22;
        headGroupRef.current.setAttribute("transform", `rotate(${headTilt.toFixed(2)} 108 78)`);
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

      // Both hands stay on the barrel: near hand by her face, far hand further along it
      const poseArm = (
        arm: typeof NEAR_ARM,
        pathEl: SVGPathElement | null,
        handEl: SVGCircleElement | null,
      ) => {
        const pose = armPose(arm, clampedAngle);
        pathEl?.setAttribute("d", pose.d);
        handEl?.setAttribute("cx", String(pose.cx));
        handEl?.setAttribute("cy", String(pose.cy));
      };
      poseArm(FAR_ARM, farArmRef.current, farHandRef.current);
      poseArm(NEAR_ARM, nearArmRef.current, nearHandRef.current);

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
     * Aim from the telescope's real screen origin toward a screen point:
     * - Enforces strict forward-only single-axis rotation limits [-66°, -10°].
     * - Never rotates behind the girl (clamps at -66° whenever the point is behind her).
     * - Sizes the beam so its endpoint reaches the point, plus a soft fade margin.
     */
    const computeAim = (clientX: number, clientY: number, reachMargin = 120) => {
      const { originX, originY, scale } = getOriginMetrics();
      const dx = clientX - originX;
      const dy = clientY - originY;

      if (dx <= 0) {
        const skyDistSvg = Math.hypot(0, Math.min(dy, -180)) / scale;
        return { angle: MIN_ANGLE_DEG, reach: clamp(skyDistSvg + 140, 560, 1150) };
      }

      // Below the horizon line, keep elevation safely in the sky so horizontal sweeping stays smooth
      const minSkyRise = Math.max(85, window.innerHeight * 0.14);
      const effectiveDy = dy < -40 ? dy : -minSkyRise;

      const rawDeg = (Math.atan2(effectiveDy, dx) * 180) / Math.PI;
      const angle = clamp(rawDeg, MIN_ANGLE_DEG, MAX_ANGLE_DEG);

      // Project the point onto the clamped beam ray so the beam ends where the point is
      const rad = (angle * Math.PI) / 180;
      const projDistPx = dx * Math.cos(rad) + effectiveDy * Math.sin(rad);
      return {
        angle,
        reach: clamp(projDistPx / scale + reachMargin, MIN_BEAM_REACH, MAX_BEAM_REACH),
      };
    };

    const startReplay = (now: number) => {
      playing = true;
      introStart = now;
      introFrom = currentAngle;
      introFromReach = currentReach;
      // Always cross a visible stretch of sky: scan low if we're high, high if we're low
      introPeak = currentAngle < -40 ? -14 : -60;
      if (!isVisible || document.hidden) return;
      startLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const now = performance.now();
      if (e.pointerType === "touch") {
        lastTouchTime = now;
      } else {
        // Desktop: hovering the stargazer replays the flashlight sweep once (edge-triggered)
        const r = container.getBoundingClientRect();
        const inside =
          e.clientX >= r.left - 12 &&
          e.clientX <= r.right + 12 &&
          e.clientY >= r.top - 12 &&
          e.clientY <= r.bottom + 12;
        if (
          inside &&
          !pointerInsideFigure &&
          !playing &&
          now - lastReplayEnd > REPLAY_COOLDOWN_MS
        ) {
          startReplay(now);
        }
        pointerInsideFigure = inside;
      }
      hasUserInteracted = true;
      const aim = computeAim(e.clientX, e.clientY);
      pointerAngle = aim.angle;
      pointerReach = aim.reach;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      if (e.pointerType === "touch") {
        lastTouchTime = performance.now();
        hasUserInteracted = true;
        const aim = computeAim(e.clientX, e.clientY);
        pointerAngle = aim.angle;
        pointerReach = aim.reach;
      }
    };

    if (reducedMotion) {
      // No sweep: rest at the default sky angle
      applyGeometry(DEFAULT_ANGLE_DEG, DEFAULT_BEAM_REACH);
      return;
    }

    applyGeometry(currentAngle, currentReach);

    let lastTime = performance.now();

    /** Scripted sweep across the sky → settle at rest. Returns true while still playing. */
    const stepIntro = (now: number) => {
      const t = (now - introStart) / 1000 - INTRO_DELAY;
      if (t < 0) {
        currentAngle = introFrom;
        currentReach = introFromReach;
        return true;
      }
      if (t < INTRO_SWEEP) {
        const e = easeInOutSine(t / INTRO_SWEEP);
        currentAngle = lerp(introFrom, introPeak, e);
        currentReach = lerp(introFromReach, 1250, e);
        return true;
      }
      if (t < INTRO_SWEEP + INTRO_SETTLE) {
        const e = easeInOutCubic((t - INTRO_SWEEP) / INTRO_SETTLE);
        currentAngle = lerp(introPeak, DEFAULT_ANGLE_DEG, e);
        currentReach = lerp(1250, DEFAULT_BEAM_REACH, e);
        return true;
      }

      currentAngle = DEFAULT_ANGLE_DEG;
      currentReach = DEFAULT_BEAM_REACH;
      holdUntil = now + REST_HOLD_MS;
      lastReplayEnd = now;
      return false;
    };

    const tick = (now: number) => {
      if (!isVisible) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (playing) {
        playing = stepIntro(now);
        applyGeometry(currentAngle, currentReach);
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      // After the sweep the beam rests at its default angle; it follows the pointer once the
      // visitor moves it, and touch devices drift back to rest after 5s idle.
      const followPointer =
        hasUserInteracted && now > holdUntil && !(isCoarsePointer && now - lastTouchTime > 5000);
      const targetAngle = followPointer ? pointerAngle : DEFAULT_ANGLE_DEG;
      const targetReach = followPointer ? pointerReach : DEFAULT_BEAM_REACH;

      // Soft exponential damping for fluid, natural optical motion
      const ease = 1 - Math.exp(-dt * 8.2);
      currentAngle += (targetAngle - currentAngle) * ease;
      currentReach += (targetReach - currentReach) * ease;
      applyGeometry(currentAngle, currentReach);

      // Resting on target with nothing to follow: stop the loop until input arrives
      const settled =
        Math.abs(targetAngle - currentAngle) < 0.02 && Math.abs(targetReach - currentReach) < 0.5;
      if (settled) {
        rafId = 0;
        // Wake again when the target is due to switch (hold ends / touch idle timeout)
        let wakeAt = 0;
        if (hasUserInteracted && now < holdUntil) wakeAt = holdUntil;
        else if (followPointer && isCoarsePointer) wakeAt = lastTouchTime + 5000;
        if (wakeAt) {
          window.clearTimeout(wakeTimer);
          wakeTimer = window.setTimeout(wake, wakeAt - now + 20);
        }
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    function startLoop() {
      window.cancelAnimationFrame(rafId);
      if (isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    }

    const wake = () => {
      if (!rafId) startLoop();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "120px 0px" },
    );
    observer.observe(container);

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else startLoop();
    };

    const onMove = (e: PointerEvent) => {
      onPointerMove(e);
      wake();
    };
    const onDown = (e: PointerEvent) => {
      onPointerDown(e);
      wake();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(wakeTimer);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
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
            <stop offset="0%" stopColor="#211b3f" stopOpacity="1" />
            <stop offset="45%" stopColor="#211b3f" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#211b3f" stopOpacity="0" />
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
          <line ref={mountStrutRef} x1="158" y1="106" x2="158.6" y2="40.5" strokeWidth="3.6" />
          <circle ref={mountCradleRef} cx="158.6" cy="40.5" r="3.4" fill="#05050a" stroke="none" />
          <rect x="152" y="103" width="12" height="9" rx="2.5" fill="#05050a" stroke="none" />
          <line x1="155" y1="111" x2="127" y2="338" strokeWidth="3.2" />
          <line x1="158" y1="111" x2="161" y2="338" strokeWidth="2.6" />
          <line x1="161" y1="111" x2="195" y2="339" strokeWidth="3.2" />
          <line x1="143" y1="214" x2="177" y2="214" strokeWidth="1.8" />
        </g>

        {/* ── GIRL STARGAZER SILHOUETTE: high ponytail, flared dress, ankle boots ── */}
        <g fill="#05050a">
          {/* Far arm sits behind her body, reaching forward to steady the barrel */}
          <path
            ref={farArmRef}
            d={INITIAL_FAR.d}
            fill="none"
            stroke="#05050a"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle ref={farHandRef} cx={INITIAL_FAR.cx} cy={INITIAL_FAR.cy} r="3.7" />

          {/* Legs */}
          <path d="M85 248 L 97.5 248 L 96.8 307 L 86 307 Z" />
          <path d="M106.5 248 L 119 248 L 118 307 L 107.5 307 Z" />

          {/* Chunky ankle boots, toes forward */}
          <path d="M83.5 301 L 99 301 L 99.6 322 C 103 324.5, 107 327.5, 107.5 332.5 L 107.5 340 L 81.5 340 L 82 329 Z" />
          <path d="M105.5 301 L 121 301 L 121.6 322 C 125 324.5, 129 327.5, 129.5 332.5 L 129.5 340 L 103.5 340 L 104 329 Z" />

          {/* Flared knee-length dress */}
          <path d="M100.5 83 C 95.5 85, 93.4 90, 93.8 97 C 94.4 108, 95.4 120, 96.2 131 C 96.6 139, 95.8 145, 94.2 150 C 84 176, 70 210, 57 243 C 73 251, 92 253.5, 107 253.5 C 121 253.5, 135 251, 147 245 C 138 211, 126 177, 118 150 C 117 144, 117.4 138, 118 131 C 119 120, 119.2 108, 117.6 97 C 116.6 90, 115 85.5, 112.6 83 Z" />

          <g ref={headGroupRef}>
            <g transform="translate(122.4 57) scale(1.14) translate(-122.4 -57)">
              {/* High, wavy ponytail falling down her back */}
              <path d="M96 46.5 C 88 41.5, 79.5 45.5, 76.5 54 C 73 62.5, 75.5 70, 72.5 78 C 69.5 86, 73.5 94, 70.5 102 C 68.8 107, 71.2 112, 75.5 113.5 C 72.6 106.5, 77.4 100.5, 78.4 94 C 79.8 86, 79.4 78, 82.4 71 C 84.6 64, 86.8 56.5, 93.4 52.5 Z" />
              <circle cx="94" cy="48.6" r="3.2" />
              {/* Profile with her eye to the eyepiece */}
              <path d="M99 43 C 109 40.5, 118.5 44.5, 121 52 C 121.6 54, 121.8 55.5, 122.4 57 L 124.6 60.6 C 124.8 61.6, 124 62.2, 122.8 62.4 L 123 64.2 C 122.4 65, 122.6 65.8, 122 66.6 C 121.6 68.6, 119.6 70.6, 116.4 71.2 C 114.6 71.6, 113.2 72.6, 112.8 74.4 L 113.6 84 L 102.4 84 L 103.4 75.6 C 96 74, 90.4 68.6, 89.8 61 C 89.2 51.6, 92.6 45.2, 99 43 Z" />
            </g>
          </g>

          {/* Near arm, raised to hold the telescope at her eye */}
          <path
            ref={nearArmRef}
            d={INITIAL_NEAR.d}
            fill="none"
            stroke="#05050a"
            strokeWidth="6.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle ref={nearHandRef} cx={INITIAL_NEAR.cx} cy={INITIAL_NEAR.cy} r="3.9" />
        </g>
      </svg>
    </div>
  );
}
