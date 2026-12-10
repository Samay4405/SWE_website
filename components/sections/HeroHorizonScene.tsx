"use client";

import { HeroAtmosphericWaves } from "./HeroAtmosphericWaves";
import { HeroTelescopeFigure } from "./HeroTelescopeFigure";

/**
 * Painterly twilight-to-sunrise horizon composition:
 * - Delicate crescent moon in the quiet upper sky
 * - Independently animated atmospheric sky waves (HeroAtmosphericWaves)
 * - Brand-yellow dawn sun that rises behind the ridges as the visitor scrolls
 * - Far, mid, and overlook mountain ridges (hill beneath the girl preserved as-is)
 * - Pure-black female engineer silhouette with interactive telescope & light beam
 * - Deeper midnight-navy & midnight-purple foreground landscape layer in front of the girl
 */
export function HeroHorizonScene() {
  return (
    <div className="hero-dawn__scene" aria-hidden="true">
      {/* Delicate crescent moon high in the clear upper-right sky */}
      <div className="hero-dawn__moon">
        <svg viewBox="0 0 48 48" width="32" height="32" fill="none">
          <defs>
            <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff7e8" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#e8dcf8" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#e8dcf8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="moonFill" x1="20%" y1="10%" x2="80%" y2="90%">
              <stop offset="0%" stopColor="#fffaf0" />
              <stop offset="100%" stopColor="#f6e3c8" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="22" fill="url(#moonHalo)" />
          <path
            d="M27.6 11.4c-5.9 1.1-10.3 6.3-10.3 12.6 0 7.1 5.7 12.8 12.8 12.8 2.4 0 4.6-.6 6.5-1.8-2.4 2.9-6.1 4.7-10.2 4.7-7.4 0-13.4-6-13.4-13.4 0-7.2 5.7-13.1 12.8-13.4.6-.1 1.2 0 1.8-.1z"
            fill="url(#moonFill)"
          />
        </svg>
      </div>

      {/* Continuously moving, independently animated atmospheric pink & purple sky waves */}
      <HeroAtmosphericWaves />

      {/* Brand-yellow (#DCC554) dawn sun: a faint warmth on the horizon at night that rises
          behind the ridges on scroll and becomes the light the page opens into */}
      <div className="hero-dawn__sun">
        <div className="hero-dawn__sun-glow" />
        <div className="hero-dawn__sun-disc" />
      </div>

      {/* The landscape (ridges + stargazer) fades on scroll as ONE group, so the
          layers never turn see-through against each other mid-scroll */}
      <div className="hero-dawn__land">
      {/* Far range — lightest violet (atmospheric perspective); each nearer range is darker */}
      <div className="hero-dawn__ridge-layer hero-dawn__ridge-layer--far">
        <svg viewBox="0 0 1600 360" preserveAspectRatio="none">
          <defs>
            <linearGradient id="farRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6a5084" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#6a5084" stopOpacity="0.62" />
            </linearGradient>
          </defs>
          <path
            d="M0 164 C 110 132, 205 112, 325 130 C 445 148, 540 94, 675 114 C 795 132, 885 156, 1010 124 C 1145 90, 1245 78, 1368 106 C 1458 126, 1532 108, 1600 96 L 1600 360 L 0 360 Z"
            fill="url(#farRidgeFill)"
          />
        </svg>
      </div>

      {/* Mid twilight range + whisper-subtle distant observatory silhouette on far right */}
      <div className="hero-dawn__ridge-layer hero-dawn__ridge-layer--mid">
        <svg viewBox="0 0 1600 380" preserveAspectRatio="none">
          <defs>
            {/* Warm lamplight spilling from the observatory's open slit */}
            <radialGradient id="domeLampGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffcf7a" stopOpacity="0.42" />
              <stop offset="45%" stopColor="#f3a96a" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#f3a96a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="midRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3b2b57" stopOpacity="1" />
              <stop offset="88%" stopColor="#2e2249" stopOpacity="1" />
              <stop offset="100%" stopColor="#2e2249" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 198 C 145 154, 285 138, 430 176 C 565 212, 705 224, 865 204 C 1025 184, 1145 142, 1288 126 C 1392 114, 1495 138, 1600 122 L 1600 380 L 0 380 Z"
            fill="url(#midRidgeFill)"
          />
          {/* Distant observatory: someone else is up stargazing too */}
          <ellipse cx="1332" cy="118" rx="22" ry="15" fill="url(#domeLampGlow)" />
          <g fill="#241a40">
            <path d="M1320 123 a12 11 0 0 1 24 0 Z" />
            <rect x="1317" y="122" width="30" height="7" rx="1" />
            <rect x="1352" y="108" width="1.8" height="20" />
            <circle cx="1352.9" cy="107.5" r="1.4" fill="#f7d5c6" opacity="0.55" />
          </g>
          {/* The lit slit in the dome */}
          <path d="M1330.7 112.6 L1333.3 112.6 L1333.6 122.6 L1330.4 122.6 Z" fill="#ffd58c" opacity="0.92" />
        </svg>
      </div>

      {/* Overlook hill directly beneath the girl — preserved exactly as-is */}
      <div className="hero-dawn__ridge-layer hero-dawn__ridge-layer--fore">
        <svg viewBox="0 0 1600 400" preserveAspectRatio="none">
          <defs>
            <linearGradient id="foreRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#211b3f" stopOpacity="1" />
              <stop offset="76%" stopColor="#1a1534" stopOpacity="1" />
              <stop offset="100%" stopColor="#1a1534" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 148 C 110 142, 215 152, 325 186 C 465 228, 635 246, 845 244 C 1065 242, 1255 216, 1425 190 C 1495 179, 1552 172, 1600 166 L 1600 400 L 0 400 Z"
            fill="url(#foreRidgeFill)"
          />
        </svg>
      </div>

      {/* Pure-black female engineer silhouette with interactive telescope & light projection */}
      <HeroTelescopeFigure />

      {/* Deep midnight-navy & midnight-purple foreground landscape layer IN FRONT OF the girl
          for richer depth and contrast while keeping her hill and figure completely unobstructed */}
      <div className="hero-dawn__ridge-layer hero-dawn__ridge-layer--front">
        <svg viewBox="0 0 1600 400" preserveAspectRatio="none">
          <defs>
            <linearGradient id="frontDarkRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0a0b1f" stopOpacity="1" />
              <stop offset="72%" stopColor="#0c0c23" stopOpacity="1" />
              <stop offset="88%" stopColor="#0c0c23" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#0c0c23" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="frontSubRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#131130" stopOpacity="1" />
              <stop offset="72%" stopColor="#100e29" stopOpacity="1" />
              <stop offset="100%" stopColor="#100e29" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Secondary deep midnight-purple shoulder sweeping ahead on the right horizon */}
          <path
            d="M0 302 C 150 298, 270 286, 360 278 C 520 264, 690 258, 885 248 C 1075 238, 1245 206, 1410 184 C 1490 174, 1552 170, 1600 168 L 1600 400 L 0 400 Z"
            fill="url(#frontSubRidgeFill)"
          />
          {/* Primary deepest midnight-navy foreground contour in front of the girl's lower slope */}
          <path
            d="M0 274 C 140 270, 265 278, 410 288 C 585 300, 770 296, 975 282 C 1165 268, 1345 234, 1495 212 C 1542 205, 1574 202, 1600 200 L 1600 400 L 0 400 Z"
            fill="url(#frontDarkRidgeFill)"
          />
        </svg>
      </div>
      </div>
    </div>
  );
}
