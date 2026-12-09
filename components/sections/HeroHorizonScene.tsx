"use client";

import { HeroAtmosphericWaves } from "./HeroAtmosphericWaves";
import { HeroTelescopeFigure } from "./HeroTelescopeFigure";

/**
 * Painterly twilight-to-sunrise horizon composition:
 * - Delicate crescent moon in the quiet upper sky
 * - Independently animated atmospheric sky waves (HeroAtmosphericWaves)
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

      {/* Far misty mountain range — soft dusky mauve dissolving into dawn mist */}
      <div className="hero-dawn__ridge-layer hero-dawn__ridge-layer--far">
        <svg viewBox="0 0 1600 360" preserveAspectRatio="none">
          <defs>
            <linearGradient id="farRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6c4d73" stopOpacity="0.52" />
              <stop offset="48%" stopColor="#9c6c84" stopOpacity="0.32" />
              <stop offset="82%" stopColor="#d99f9e" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#f4cec2" stopOpacity="0" />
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
            <linearGradient id="midRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2e2149" stopOpacity="0.84" />
              <stop offset="42%" stopColor="#4c3562" stopOpacity="0.56" />
              <stop offset="76%" stopColor="#9c6c86" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#eac0b6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 198 C 145 154, 285 138, 430 176 C 565 212, 705 224, 865 204 C 1025 184, 1145 142, 1288 126 C 1392 114, 1495 138, 1600 122 L 1600 380 L 0 380 Z"
            fill="url(#midRidgeFill)"
          />
          <g fill="#352652" opacity="0.62">
            <path d="M1320 123 a12 11 0 0 1 24 0 Z" />
            <rect x="1317" y="122" width="30" height="7" rx="1" />
            <rect x="1352" y="108" width="1.8" height="20" />
            <circle cx="1352.9" cy="107.5" r="1.4" fill="#f7d5c6" opacity="0.55" />
          </g>
        </svg>
      </div>

      {/* Overlook hill directly beneath the girl — preserved exactly as-is */}
      <div className="hero-dawn__ridge-layer hero-dawn__ridge-layer--fore">
        <svg viewBox="0 0 1600 400" preserveAspectRatio="none">
          <defs>
            <linearGradient id="foreRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1b1736" stopOpacity="0.96" />
              <stop offset="30%" stopColor="#2b2347" stopOpacity="0.88" />
              <stop offset="58%" stopColor="#564169" stopOpacity="0.52" />
              <stop offset="82%" stopColor="#b07c92" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#f3cec4" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="foreCrestRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e8b8ba" stopOpacity="0.22" />
              <stop offset="28%" stopColor="#f3cabf" stopOpacity="0.34" />
              <stop offset="65%" stopColor="#d9a5be" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#f3cabf" stopOpacity="0.24" />
            </linearGradient>
          </defs>
          <path
            d="M0 148 C 110 142, 215 152, 325 186 C 465 228, 635 246, 845 244 C 1065 242, 1255 216, 1425 190 C 1495 179, 1552 172, 1600 166 L 1600 400 L 0 400 Z"
            fill="url(#foreRidgeFill)"
          />
          <path
            d="M0 148 C 110 142, 215 152, 325 186 C 465 228, 635 246, 845 244 C 1065 242, 1255 216, 1425 190 C 1495 179, 1552 172, 1600 166"
            fill="none"
            stroke="url(#foreCrestRim)"
            strokeWidth="1.2"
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
              <stop offset="0%" stopColor="#080a1c" stopOpacity="0.97" />
              <stop offset="28%" stopColor="#12102c" stopOpacity="0.9" />
              <stop offset="56%" stopColor="#241a42" stopOpacity="0.58" />
              <stop offset="80%" stopColor="#694b74" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#f3cec4" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="frontSubRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0d0e26" stopOpacity="0.92" />
              <stop offset="38%" stopColor="#1c1638" stopOpacity="0.72" />
              <stop offset="72%" stopColor="#4c3863" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#f3cec4" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="frontCrestRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9f8bc2" stopOpacity="0.06" />
              <stop offset="32%" stopColor="#b89ad1" stopOpacity="0.14" />
              <stop offset="72%" stopColor="#c9a5ce" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#dfb9c8" stopOpacity="0.14" />
            </linearGradient>
          </defs>
          {/* Secondary deep midnight-purple shoulder sweeping ahead on the right horizon */}
          <path
            d="M360 278 C 520 264, 690 258, 885 248 C 1075 238, 1245 206, 1410 184 C 1490 174, 1552 170, 1600 168 L 1600 400 L 360 400 Z"
            fill="url(#frontSubRidgeFill)"
          />
          {/* Primary deepest midnight-navy foreground contour in front of the girl's lower slope */}
          <path
            d="M0 274 C 140 270, 265 278, 410 288 C 585 300, 770 296, 975 282 C 1165 268, 1345 234, 1495 212 C 1542 205, 1574 202, 1600 200 L 1600 400 L 0 400 Z"
            fill="url(#frontDarkRidgeFill)"
          />
          <path
            d="M0 274 C 140 270, 265 278, 410 288 C 585 300, 770 296, 975 282 C 1165 268, 1345 234, 1495 212 C 1542 205, 1574 202, 1600 200"
            fill="none"
            stroke="url(#frontCrestRim)"
            strokeWidth="1"
          />
        </svg>
      </div>
    </div>
  );
}
