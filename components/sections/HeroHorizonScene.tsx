import { HeroAtmosphericWaves } from "./HeroAtmosphericWaves";
import { HeroTelescopeFigure } from "./HeroTelescopeFigure";

/**
 * Twilight-to-sunrise horizon:
 * - Crescent moon in the quiet upper sky
 * - Atmospheric sky waves (HeroAtmosphericWaves)
 * - A brand-yellow sun: a sharp disc that rises from behind the far range on scroll
 *   (clipped by the range's crest) with a separate glow that blooms into the white page
 * - Four ranges, darkest and fully opaque in front, lighter and a little translucent
 *   with distance. On scroll they sink at different speeds; on pointer move they shift
 *   by depth (CSS in Hero.css, fed by --scroll-p, --hd-px and --hd-py)
 * - The stargazer on the overlook hill, in that hill's colour
 */
export function HeroHorizonScene() {
  return (
    <div className="hero-dawn__scene" aria-hidden="true">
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

      <HeroAtmosphericWaves />

      <div className="hero-dawn__land">
        {/* Far range: lightest and slightly translucent (atmospheric perspective) */}
        <div className="hero-dawn__ridge-layer hero-dawn__ridge-layer--far">
          {/* Sun glow, behind the range: only its upper part shows over the crest */}
          <div className="hero-dawn__sun-glow" />
          {/* The sun disc rises inside the far range's box, masked to the sky above its
              crest, so it is always cleanly clipped behind the hills */}
          <div className="hero-dawn__sun-clip">
            <div className="hero-dawn__sun-disc" />
          </div>
          <svg viewBox="0 0 1600 360" preserveAspectRatio="none">
            <defs>
              <linearGradient id="farRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6a5084" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#5e4679" stopOpacity="0.94" />
              </linearGradient>
            </defs>
            <path
              d="M0 164 C 110 132, 205 112, 325 130 C 445 148, 540 94, 675 114 C 795 132, 885 156, 1010 124 C 1145 90, 1245 78, 1368 106 C 1458 126, 1532 108, 1600 96 L 1600 360 L 0 360 Z"
              fill="url(#farRidgeFill)"
            />
          </svg>
        </div>

        {/* Mid range */}
        <div className="hero-dawn__ridge-layer hero-dawn__ridge-layer--mid">
          <svg viewBox="0 0 1600 380" preserveAspectRatio="none">
            <defs>
              <linearGradient id="midRidgeFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3b2b57" stopOpacity="0.97" />
                <stop offset="88%" stopColor="#2e2249" stopOpacity="1" />
                <stop offset="100%" stopColor="#2e2249" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d="M0 198 C 145 154, 285 138, 430 176 C 565 212, 705 224, 865 204 C 1025 184, 1145 142, 1288 126 C 1392 114, 1495 138, 1600 122 L 1600 380 L 0 380 Z"
              fill="url(#midRidgeFill)"
            />
          </svg>
        </div>

        {/* Overlook hill she stands on */}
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

        <HeroTelescopeFigure />

        {/* Front range, darkest, in front of her hill */}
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
            <path
              d="M0 302 C 150 298, 270 286, 360 278 C 520 264, 690 258, 885 248 C 1075 238, 1245 206, 1410 184 C 1490 174, 1552 170, 1600 168 L 1600 400 L 0 400 Z"
              fill="url(#frontSubRidgeFill)"
            />
            <path
              d="M0 274 C 140 270, 265 278, 410 288 C 585 300, 770 296, 975 282 C 1165 268, 1345 234, 1495 212 C 1542 205, 1574 202, 1600 200 L 1600 400 L 0 400 Z"
              fill="url(#frontDarkRidgeFill)"
            />
          </svg>
        </div>
      </div>

      {/* Mist the sinking hills settle into, so their bases never meet the page in a hard line */}
      <div className="hero-dawn__mist" />

      {/* Bloom: once the sun clears the hills its light carries the scene into the page */}
      <div className="hero-dawn__sun-bloom" />
    </div>
  );
}
