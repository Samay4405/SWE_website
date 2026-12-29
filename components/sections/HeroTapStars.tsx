"use client";

import { useState } from "react";
import "./HeroTapStars.css";

/**
 * Phones only (hidden from 768px up in HeroTapStars.css): a few faint constellations in
 * the open sky. Tapping a star makes it flare and stay bright; once every star of a
 * constellation is lit, its lines glow and its name appears.
 *
 * Purely decorative, so the layer is hidden from assistive tech and the tab order.
 */

interface TapConstellation {
  id: string;
  name: string;
  /** x: % of screen width, y: % of screen height, size: core diameter in px */
  stars: { x: number; y: number; size: number }[];
  edges: [number, number][];
  label: { x: number; y: number };
}

const TAP_CONSTELLATIONS: TapConstellation[] = [
  {
    id: "cassiopeia",
    name: "Cassiopeia",
    stars: [
      { x: 8, y: 13, size: 5 },
      { x: 19, y: 18.5, size: 6 },
      { x: 31, y: 14.5, size: 5 },
      { x: 43, y: 19.5, size: 5 },
      { x: 54, y: 13, size: 6 },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
    label: { x: 31, y: 21 },
  },
  {
    id: "summer-triangle",
    name: "Summer Triangle",
    stars: [
      { x: 68, y: 19, size: 6 },
      { x: 92, y: 17.5, size: 5 },
      { x: 83, y: 23.5, size: 5 },
    ],
    edges: [[0, 1], [1, 2], [2, 0]],
    label: { x: 80, y: 25 },
  },
  {
    // Where the telescope is pointing
    id: "big-dipper",
    name: "The Big Dipper",
    stars: [
      { x: 51, y: 63.5, size: 5 },
      { x: 62, y: 62, size: 5 },
      { x: 71, y: 64.5, size: 6 },
      { x: 79, y: 67, size: 5 },
      { x: 78, y: 73, size: 5 },
      { x: 92, y: 74, size: 5 },
      { x: 94, y: 66.5, size: 6 },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
    label: { x: 80, y: 75.5 },
  },
];

export function HeroTapStars() {
  /** Tap count per star ("constellation:index"); any count above 0 means lit */
  const [taps, setTaps] = useState<Record<string, number>>({});
  const started = Object.keys(taps).length > 0;

  return (
    <div className="hero-tap" aria-hidden="true">
      {TAP_CONSTELLATIONS.map((c) => {
        const lit = (i: number) => (taps[`${c.id}:${i}`] ?? 0) > 0;
        const complete = c.stars.every((_, i) => lit(i));
        return (
          <div key={c.id} className="hero-tap__group" data-complete={complete || undefined}>
            <svg className="hero-tap__lines" viewBox="0 0 100 100" preserveAspectRatio="none">
              {c.edges.map(([a, b]) => (
                <line
                  key={`${a}-${b}`}
                  x1={c.stars[a].x}
                  y1={c.stars[a].y}
                  x2={c.stars[b].x}
                  y2={c.stars[b].y}
                  vectorEffect="non-scaling-stroke"
                  data-lit={(lit(a) && lit(b)) || undefined}
                />
              ))}
            </svg>

            {c.stars.map((star, i) => {
              const key = `${c.id}:${i}`;
              const count = taps[key] ?? 0;
              return (
                <button
                  key={key}
                  type="button"
                  tabIndex={-1}
                  className="hero-tap__star"
                  data-lit={count > 0 || undefined}
                  style={
                    {
                      left: `${star.x}%`,
                      top: `${star.y}%`,
                      "--size": `${star.size}px`,
                      "--delay": `${(i * 0.7) % 3}s`,
                    } as React.CSSProperties
                  }
                  onClick={() => setTaps((t) => ({ ...t, [key]: (t[key] ?? 0) + 1 }))}
                >
                  <span className="hero-tap__core" />
                  {/* Remounted on every tap, so the flare replays */}
                  {count > 0 && <span key={count} className="hero-tap__flare" />}
                </button>
              );
            })}

            <span
              className={`hero-tap__name hero-tap__name--${c.id}`}
              style={{ left: `${c.label.x}%`, top: `${c.label.y}%` }}
            >
              {c.name}
            </span>
          </div>
        );
      })}

      <span className="hero-tap__hint" data-hidden={started || undefined}>
        Tap the stars
      </span>
    </div>
  );
}
