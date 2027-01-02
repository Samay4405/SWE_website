"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  animate,
  useInView,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import type { EditorialTeamMember } from "@/content/teamData";

interface CylindricalTeamCarouselProps {
  members: EditorialTeamMember[];
  size?: "default" | "compact" | "heads";
  perspectiveReferenceCount?: number;
  className?: string;
}

/** Horizontal edge fade: transparent at each side, fully visible after --edge-fade */
const EDGE_FADE_MASK =
  "linear-gradient(to right, transparent 0, #000 var(--edge-fade), #000 calc(100% - var(--edge-fade)), transparent 100%)";
/** How far the mask area extends above/below the stage (px), so shadows aren't clipped */
const EDGE_MASK_BLEED = 60;

export function CylindricalTeamCarousel({
  members,
  size = "default",
  perspectiveReferenceCount,
  className = "",
}: CylindricalTeamCarouselProps) {
  const prefersReducedMotion = useReducedMotion();

  // Load every photo once the carousel is about to scroll into view. Plain lazy loading
  // only fetches a card's photo as it rotates on screen, which left blank cards on phones.
  const rootRef = useRef<HTMLDivElement>(null);
  const isNear = useInView(rootRef, { once: true, margin: "600px 0px" });
  const faceCount = members.length;
  const isHeads = size === "heads";
  const isCompact = size === "compact";
  const usesCompactDimensions = isHeads || isCompact;

  // Responsive dimensions for card and cylinder:
  // - "default": Large hero scale (Core Team full width)
  // - "compact" and "heads": Shared dimensions for the two-column team sections
  // - "heads": the same card height, slightly narrower with a tight gap. Its ring holds
  //   far more cards than Core Team's, and the radius grows with (width + gap), so at the
  //   compact spacing the neighbouring cards fell half outside the column. This brings
  //   them fully into view (and the next ones fully out) without changing the rotation.
  const [cardDim, setCardDim] = useState(() => {
    if (isHeads) {
      return { width: 230, height: 370, gap: 6 };
    }
    if (usesCompactDimensions) {
      return { width: 245, height: 370, gap: 24 };
    }
    return { width: 280, height: 420, gap: 32 };
  });

  useEffect(() => {
    const updateDimensions = () => {
      const w = window.innerWidth;
      if (isHeads) {
        if (w < 640) {
          setCardDim({ width: 198, height: 330, gap: 6 });
        } else if (w < 1024) {
          setCardDim({ width: 212, height: 345, gap: 6 });
        } else {
          setCardDim({ width: 230, height: 370, gap: 6 });
        }
      } else if (usesCompactDimensions) {
        if (w < 640) {
          setCardDim({ width: 210, height: 330, gap: 18 });
        } else if (w < 1024) {
          setCardDim({ width: 225, height: 345, gap: 20 });
        } else {
          setCardDim({ width: 245, height: 370, gap: 24 });
        }
      } else {
        if (w < 640) {
          setCardDim({ width: 230, height: 370, gap: 24 });
        } else if (w < 1024) {
          setCardDim({ width: 255, height: 395, gap: 28 });
        } else {
          setCardDim({ width: 280, height: 420, gap: 32 });
        }
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions, { passive: true });
    return () => window.removeEventListener("resize", updateDimensions);
  }, [isHeads, usesCompactDimensions]);

  const stepAngle = 360 / faceCount;

  // Exact cylinder radius formula ensuring adjacent cards have sufficient horizontal separation with ZERO overlap:
  // radius = (cardWidth + gap) / (2 * Math.sin(Math.PI / faceCount))
  const radius = Math.round(
    (cardDim.width + cardDim.gap) / (2 * Math.sin(Math.PI / faceCount))
  );

  // Match the Heads' front-card projection to Core Team while retaining its own cylinder radius.
  const referenceRadius = perspectiveReferenceCount
    ? Math.round(
        (cardDim.width + cardDim.gap) /
          (2 * Math.sin(Math.PI / perspectiveReferenceCount))
      )
    : radius;
  const perspective =
    isHeads && perspectiveReferenceCount
      ? (1400 * radius) / referenceRadius
      : 1400;

  // Dynamic vertical stage calculation:
  // In 3D perspective, when a card rotates to the front (translateZ = +radius),
  // its apparent on-screen scale is: perspective / (perspective - radius).
  // Account for perspective projection so the stage fits the rendered front card.
  const maxPerspectiveScale = perspective / Math.max(perspective - radius, 250);
  const projectedCardHeight = Math.ceil(cardDim.height * maxPerspectiveScale);

  // Crisp text: instead of letting perspective magnify the front card (which makes the
  // browser upscale an already-rasterized bitmap → blurry text), lay the cylinder out
  // at its final on-screen size and push the hub back by the radius. The front card then
  // sits at z = 0 (scale exactly 1) and the card content is zoomed natively, so text is
  // rendered at full resolution. The projected image is identical to before.
  const renderScale = maxPerspectiveScale;
  const renderWidth = Math.round(cardDim.width * renderScale);
  const renderHeight = Math.round(cardDim.height * renderScale);
  const renderRadius = Math.round(radius * renderScale);
  const stageHeight = Math.max(
    projectedCardHeight + 40,
    cardDim.height + 60
  );

  // Motion value for continuous rotation in degrees
  const rotation = useMotionValue(0);

  // Drag interaction tracking
  const startRotation = useRef(0);
  const isDragging = useRef(false);

  const handlePanStart = () => {
    isDragging.current = true;
    startRotation.current = rotation.get();
  };

  const handlePan = (_: unknown, info: PanInfo) => {
    // Convert horizontal pixel drag to rotation angle based on cylinder circumference
    const circumference = 2 * Math.PI * radius;
    const degreesPerPixel = 360 / circumference;
    rotation.set(startRotation.current + info.offset.x * degreesPerPixel);
  };

  const handlePanEnd = (_: unknown, info: PanInfo) => {
    isDragging.current = false;
    const circumference = 2 * Math.PI * radius;
    const degreesPerPixel = 360 / circumference;

    // Add momentum with smooth spring deceleration
    const velocityFactor = 0.28;
    const target = rotation.get() + info.velocity.x * degreesPerPixel * velocityFactor;

    animate(rotation, target, {
      type: "spring",
      stiffness: 75,
      damping: 24,
      mass: 0.25,
    });
  };

  const rotateToStep = useCallback(
    (direction: "next" | "prev") => {
      const current = rotation.get();
      const delta = direction === "next" ? -stepAngle : stepAngle;
      // Round to nearest slot step for clean alignment
      const currentSlot = Math.round(current / stepAngle);
      const target = (currentSlot + (direction === "next" ? -1 : 1)) * stepAngle;

      animate(rotation, target, {
        type: "spring",
        stiffness: 85,
        damping: 22,
        mass: 0.2,
      });
    },
    [rotation, stepAngle]
  );

  // 65% photo height, 35% white info panel
  const photoHeight = Math.round(cardDim.height * 0.65);
  const infoPanelHeight = cardDim.height - photoHeight;

  return (
    <div ref={rootRef} className={`relative w-full select-none ${className}`}>
      {/* Soft left/right edge fade. Done as a mask on the cards themselves rather than
          a page-coloured overlay, so it never paints a dark band over the background
          (e.g. when the cursor glow lights it). The equal negative margin + padding
          extends the mask area vertically so card shadows aren't clipped, without
          changing the layout. */}
      <div
        className={
          isHeads
            ? "[--edge-fade:1rem] sm:[--edge-fade:1.5rem]"
            : "[--edge-fade:2rem] sm:[--edge-fade:3.5rem] md:[--edge-fade:4rem]"
        }
        style={{
          marginBlock: -EDGE_MASK_BLEED,
          paddingBlock: EDGE_MASK_BLEED,
          WebkitMaskImage: EDGE_FADE_MASK,
          maskImage: EDGE_FADE_MASK,
        }}
      >
      {/* ── 3D Cylindrical Stage ── */}
      <div
        className="relative w-full overflow-visible py-2 sm:py-3"
        style={{
          minHeight: `${stageHeight}px`,
          height: `${stageHeight}px`,
        }}
      >
        {/* Drag is captured on this flat (untransformed) stage rather than on the 3D hub:
            the hub is pushed back in Z and its cards are zoomed, and browsers hit-test
            such 3D content unreliably, which made grabbing the carousel hit-or-miss. */}
        <motion.div
          onPanStart={handlePanStart}
          onPan={handlePan}
          onPanEnd={handlePanEnd}
          className="relative mx-auto flex h-full w-full items-center justify-center cursor-grab active:cursor-grabbing overflow-visible"
          style={{
            perspective: `${perspective}px`,
            transformStyle: "preserve-3d",
            touchAction: "pan-y",
          }}
        >
          {/* Rotatable Cylinder Hub */}
          <motion.div
            style={{
              z: -renderRadius,
              rotateY: prefersReducedMotion ? 0 : rotation,
              transformStyle: "preserve-3d",
              position: "relative",
              width: `${renderWidth}px`,
              height: `${renderHeight}px`,
            }}
            className="flex items-center justify-center origin-center"
            tabIndex={0}
            role="region"
            aria-label="3D Cylindrical Team Carousel. Use arrow buttons or keyboard arrow keys to rotate."
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") rotateToStep("prev");
              if (e.key === "ArrowRight") rotateToStep("next");
            }}
          >
            {members.map((member, index) => {
              const cardAngle = index * stepAngle;

              return (
                <div
                  key={member.id}
                  style={{
                    position: "absolute",
                    width: `${renderWidth}px`,
                    height: `${renderHeight}px`,
                    transform: `rotateY(${cardAngle}deg) translateZ(${renderRadius}px)`,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transformStyle: "flat",
                  }}
                  className="origin-center transition-shadow duration-300 pointer-events-auto"
                >
                  {/* ── Profile Card: 65% Photo + 35% Information Panel ── */}
                  <div
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-line shadow-[0_14px_36px_-16px_rgba(109,40,217,0.14)] transition-all duration-300 hover:border-accent-ink/40 hover:shadow-[0_20px_48px_-12px_rgba(109,40,217,0.22)]"
                    style={{
                      width: `${cardDim.width}px`,
                      height: `${cardDim.height}px`,
                      zoom: renderScale,
                      background: "var(--glass-strong)",
                      backdropFilter: "blur(10px)",
                      WebkitBackdropFilter: "blur(10px)",
                      transformStyle: "flat",
                      WebkitFontSmoothing: "antialiased",
                      MozOsxFontSmoothing: "grayscale",
                      textRendering: "optimizeLegibility",
                    }}
                  >
                    {/* UPPER SECTION — Member Photograph (At least 65% of total card height) */}
                    <div
                      className="relative w-full overflow-hidden bg-[#F4F1F8] dark:bg-surface-2 flex-shrink-0"
                      style={{
                        height: `${photoHeight}px`,
                      }}
                    >
                      <Image
                        src={member.photo}
                        alt={`Portrait of ${member.name}`}
                        fill
                        draggable={false}
                        sizes={`${renderWidth}px`}
                        className="object-cover object-top select-none transition-transform duration-700 ease-out group-hover:scale-105"
                        style={{
                          objectPosition: `${member.photoPosition?.x ?? 50}% ${member.photoPosition?.y ?? 0}%`,
                          transform: `scale(${member.photoScale ?? 1})`,
                        }}
                        priority={index < 4}
                        loading={index < 4 ? undefined : isNear ? "eager" : "lazy"}
                      />

                      {/* Subtle editorial vignette & bottom boundary blend */}
                      <div
                        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-70"
                        aria-hidden="true"
                      />
                    </div>

                    {/* LOWER SECTION — Dedicated Information Panel (35% of total card height with crisp typography) */}
                    <div
                      className={`relative flex flex-none flex-col justify-center bg-transparent ${
                        usesCompactDimensions
                          ? "px-3.5 py-2.5 sm:px-4 sm:py-3"
                          : "px-4 py-3 sm:px-5 sm:py-3.5"
                      } text-left border-t border-line`}
                      style={{
                        WebkitFontSmoothing: "antialiased",
                        MozOsxFontSmoothing: "grayscale",
                        textRendering: "optimizeLegibility",
                        height: `${infoPanelHeight}px`,
                      }}
                    >
                      {/* Member Full Name (High contrast, bold, sharp) */}
                      <h4
                        className={`${
                          usesCompactDimensions
                            ? "text-[15px] sm:text-[16px]"
                            : "text-[16px] sm:text-[17.5px]"
                        } font-semibold tracking-tight text-ink leading-tight truncate`}
                        style={{
                          fontFamily: "var(--font-display), system-ui, sans-serif",
                        }}
                      >
                        {member.name}
                      </h4>

                      {/* Designation (Refined, crisp uppercase) */}
                      <p
                        className={`mt-0.5 sm:mt-1 ${
                          usesCompactDimensions
                            ? "text-[9.5px] max-sm:text-[10.5px] max-sm:tracking-[0.04em] sm:text-[10px] tracking-[0.14em]"
                            : "text-[10.5px] sm:text-[11px] tracking-[0.14em]"
                        } font-normal uppercase text-ink-soft line-clamp-1`}
                      >
                        {member.designation}
                      </p>

                      {/* Personal Quote (Clear medium weight italic, high contrast charcoal) */}
                      <div className="mt-1 sm:mt-1.5 flex items-start gap-1">
                        <Quote className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-accent-ink flex-shrink-0 mt-0.5 stroke-[2.2]" />
                        <p
                          className={`${
                            usesCompactDimensions
                              ? "text-[11px] max-sm:text-[12px] sm:text-[11.5px]"
                              : "text-[11.5px] sm:text-[12px]"
                          } leading-tight sm:leading-snug text-[#2E2A40] dark:text-ink italic font-medium`}
                          style={{
                            fontFamily: "var(--font-sans), system-ui, sans-serif",
                          }}
                        >
                          &ldquo;{member.quote}&rdquo;
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
      </div>

      {/* ── Centered Carousel Navigation ── */}
      <div className="relative z-20 mt-3 flex justify-center sm:mt-4">
        <div className="flex items-center gap-1.5 max-md:gap-2">
          <button
            type="button"
            onClick={() => rotateToStep("prev")}
            aria-label="Rotate carousel to previous member"
            className="group flex h-9 w-9 max-md:h-11 max-md:w-11 items-center justify-center rounded-full border border-line bg-white/80 dark:bg-surface-2/80 backdrop-blur-xs text-accent-ink shadow-sm transition-all duration-200 hover:border-accent-ink hover:bg-[#f3edff] dark:hover:bg-surface-3 hover:text-ink active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink"
          >
            <ChevronLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={() => rotateToStep("next")}
            aria-label="Rotate carousel to next member"
            className="group flex h-9 w-9 max-md:h-11 max-md:w-11 items-center justify-center rounded-full border border-line bg-white/80 dark:bg-surface-2/80 backdrop-blur-xs text-accent-ink shadow-sm transition-all duration-200 hover:border-accent-ink hover:bg-[#f3edff] dark:hover:bg-surface-3 hover:text-ink active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-ink"
          >
            <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
