"use client";

import React, { useState } from "react";
import { motion, type Transition } from "framer-motion";
import { cn } from "cn";

export interface Text3DFlipProps {
  children: string;
  className?: string;
  textClassName?: string;
  flipTextClassName?: string;
  rotateDirection?: "top" | "bottom";
  staggerDuration?: number;
  staggerFrom?: "first" | "last";
  transition?: Transition;
  trigger?: "hover" | "click" | "auto";
  periodColor?: string;
}

export function Text3DFlip({
  children,
  className,
  textClassName,
  flipTextClassName,
  rotateDirection = "top",
  staggerDuration = 0.03,
  staggerFrom = "first",
  transition = { type: "spring", damping: 25, stiffness: 160 },
  periodColor = "#6d28d9",
}: Text3DFlipProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  // Split into characters
  const chars = children.split("");

  return (
    <span
      className={cn("inline-flex items-center cursor-pointer select-none", className)}
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      onClick={() => setIsFlipped((prev) => !prev)}
      style={{ perspective: 1100 }}
      aria-label={children}
    >
      <span className="inline-flex">
        {chars.map((char, index) => {
          if (char === ".") {
            return (
              <span
                key={index}
                style={{ color: periodColor }}
                className="inline-block not-italic ml-[0.02em]"
              >
                .
              </span>
            );
          }

          const delay =
            staggerFrom === "first"
              ? index * staggerDuration
              : (chars.length - 1 - index) * staggerDuration;

          return (
            <span
              key={index}
              className="relative inline-block overflow-visible"
              style={{
                transformStyle: "preserve-3d",
                height: "0.86em",
                lineHeight: "0.86em",
              }}
            >
              <motion.span
                className="relative inline-block w-full h-full"
                style={{
                  transformStyle: "preserve-3d",
                  transformOrigin: "50% 50% -0.43em",
                }}
                animate={{
                  rotateX: isFlipped ? (rotateDirection === "top" ? 90 : -90) : 0,
                }}
                transition={{
                  ...transition,
                  delay,
                }}
              >
                {/* Front face */}
                <span
                  className={cn("block backface-hidden", textClassName)}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "translateZ(0.43em)",
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>

                {/* Flipped face (rising from bottom when rotating top) */}
                <span
                  className={cn(
                    "absolute inset-0 block backface-hidden",
                    flipTextClassName
                  )}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    color: periodColor,
                    transform:
                      rotateDirection === "top"
                        ? "rotateX(-90deg) translateZ(0.43em)"
                        : "rotateX(90deg) translateZ(0.43em)",
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
