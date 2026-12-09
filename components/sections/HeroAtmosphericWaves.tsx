"use client";

/**
 * Independently animated atmospheric sky waves.
 * Each wave is rendered as its own tileable 2-period SVG track (viewBox width 3200,
 * exact C1 continuity across x = 0, 1600, 3200) and translated smoothly by -50%
 * via GPU-composited CSS transforms at distinct speeds, directions, and subtle
 * vertical amplitudes. Both bands are heavily feathered and kept faint so they read
 * as atmosphere rather than stripes behind the heading.
 */
export function HeroAtmosphericWaves() {
  return (
    <div className="hero-dawn__waves" aria-hidden="true">
      {/* Layer 1: Upper dusky lavender-pink cloud veil — very slow leftward drift */}
      <div className="hero-dawn__wave-layer hero-dawn__wave-layer--1">
        <div className="hero-dawn__wave-track hero-dawn__wave-track--left">
          <svg viewBox="0 0 3200 420" preserveAspectRatio="none">
            <defs>
              {/* Wide feather so the band reads as haze, not a flat stripe. Baked into the
                  track's own raster, so the drifting transform stays compositor-only. */}
              <filter id="waveHaze1" x="-5%" y="-60%" width="110%" height="220%">
                <feGaussianBlur stdDeviation="22 18" />
              </filter>
              <linearGradient id="waveFill1" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#e6b6c2" stopOpacity="0.08" />
                <stop offset="55%" stopColor="#d4a0be" stopOpacity="0.055" />
                <stop offset="100%" stopColor="#d4a0be" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 148 C 190 148, 280 96, 480 118 C 680 140, 820 198, 1060 156 C 1260 120, 1410 148, 1600 148 C 1790 148, 1880 96, 2080 118 C 2280 140, 2420 198, 2660 156 C 2860 120, 3010 148, 3200 148 L 3200 290 C 3000 290, 2840 245, 2620 264 C 2380 284, 2180 232, 1940 256 C 1760 274, 1720 290, 1600 290 C 1400 290, 1240 245, 1020 264 C 780 284, 580 232, 340 256 C 160 274, 120 290, 0 290 Z"
              fill="url(#waveFill1)"
              filter="url(#waveHaze1)"
            />
          </svg>
        </div>
      </div>

      {/* Layer 2: Mid-lower warm rose-blush mist layer — slower rightward drift */}
      <div className="hero-dawn__wave-layer hero-dawn__wave-layer--2">
        <div className="hero-dawn__wave-track hero-dawn__wave-track--right">
          <svg viewBox="0 0 3200 420" preserveAspectRatio="none">
            <defs>
              <filter id="waveHaze2" x="-5%" y="-60%" width="110%" height="220%">
                <feGaussianBlur stdDeviation="26 20" />
              </filter>
              <linearGradient id="waveFill2" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f3c5ba" stopOpacity="0.085" />
                <stop offset="60%" stopColor="#e4b0be" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#e4b0be" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 226 C 210 226, 360 176, 590 202 C 810 228, 960 270, 1210 220 C 1380 186, 1470 226, 1600 226 C 1810 226, 1960 176, 2190 202 C 2410 228, 2560 270, 2810 220 C 2980 186, 3070 226, 3200 226 L 3200 365 C 2990 365, 2820 330, 2590 344 C 2360 358, 2170 318, 1920 340 C 1740 356, 1710 365, 1600 365 C 1390 365, 1220 330, 990 344 C 760 358, 570 318, 320 340 C 140 356, 110 365, 0 365 Z"
              fill="url(#waveFill2)"
              filter="url(#waveHaze2)"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
