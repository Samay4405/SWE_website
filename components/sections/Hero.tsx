"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Typewriter } from "@/components/ui/Typewriter";
import { cormorantGaramond } from "@/lib/fonts";
import { scrollToSection } from "@/lib/scrollToSection";
import { startFrameTask, stopFrameTask } from "@/lib/frameLoop";
import { heroIntroCssVars } from "@/lib/heroTimeline";
import { HeroNightSky } from "./HeroNightSky";
import { HeroHorizonScene } from "./HeroHorizonScene";
import "./Hero.css";

const ROTATING_WORDS = ["lead", "collaborate", "network", "innovate", "build", "inspire"];

/* Opening timeline (lib/heroTimeline.ts) exposed to the CSS as --hd-t-* custom properties */
const INTRO_STYLE = heroIntroCssVars() as React.CSSProperties;

export function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const section = heroRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateProgress = () => {
      stopFrameTask(updateProgress);
      const rect = section.getBoundingClientRect();
      // Progress 0 at top of page -> 1 as hero scrolls smoothly into the white sections below
      const travel = Math.max(1, rect.height * 0.78);
      const p = Math.max(0, Math.min(1, -rect.top / travel));
      scrollProgressRef.current = p;
      section.style.setProperty("--scroll-p", reducedMotion ? "0" : p.toFixed(4));
      // Lets CSS drop the scroll cue (and its loop) once the visitor has started scrolling
      section.toggleAttribute("data-scrolled", p > 0.12);
    };

    // Measured on the shared hero frame loop (at most once per frame)
    const onScroll = () => startFrameTask(updateProgress);

    // Pause the CSS loops (wave drift, scroll cue) while the hero is off-screen or the
    // tab is hidden, matching the canvas and telescope, which stop their own frames
    let onScreen = true;
    const syncPaused = () => section.toggleAttribute("data-offscreen", !onScreen || document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      syncPaused();
    });
    observer.observe(section);
    document.addEventListener("visibilitychange", syncPaused);

    // Pointer depth: every landscape layer shifts by its depth (Hero.css reads --hd-px and
    // --hd-py, -1..1). Mouse only, and off for reduced motion.
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, last: 0 };
    const stepPointer = (now: number) => {
      const dt = Math.min(0.05, (now - (pointer.last || now)) / 1000);
      pointer.last = now;
      const k = 1 - Math.exp(-dt * 4);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      const settled = Math.abs(pointer.tx - pointer.x) < 0.002 && Math.abs(pointer.ty - pointer.y) < 0.002;
      if (settled) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
        pointer.last = 0;
        stopFrameTask(stepPointer);
      }
      section.style.setProperty("--hd-px", pointer.x.toFixed(4));
      section.style.setProperty("--hd-py", pointer.y.toFixed(4));
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !onScreen) return;
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      startFrameTask(stepPointer);
    };
    const trackPointer = finePointer && !reducedMotion;
    if (trackPointer) window.addEventListener("pointermove", onPointerMove, { passive: true });

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      stopFrameTask(updateProgress);
      stopFrameTask(stepPointer);
      if (trackPointer) window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", syncPaused);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      className={`hero-dawn ${cormorantGaramond.variable}`}
      aria-labelledby="hero-title"
      style={INTRO_STYLE}
    >
      {/* Continuous Night-to-Sunrise atmospheric sky canvas */}
      <div className="hero-dawn__sky" aria-hidden="true" />
      <div className="hero-dawn__nebula" aria-hidden="true" />
      {/* Faint Milky Way: a static band concentric with the sky's rotation centre, so it
          never needs redrawing while the stars turn */}
      <div className="hero-dawn__milkyway" aria-hidden="true" />
      <div className="hero-dawn__sunrise-veil" aria-hidden="true" />
      {/* Opening only: a twilight veil that lifts as the sky deepens into night */}
      <div className="hero-dawn__dusk-veil" aria-hidden="true" />
      <div className="hero-dawn__grain" aria-hidden="true" />

      {/* High-DPI starfield, authentic constellations & occasional shooting stars */}
      <HeroNightSky scrollProgressRef={scrollProgressRef} />

      {/* Crescent moon, atmospheric twilight ribbons, layered horizon & female engineer silhouette */}
      <HeroHorizonScene />

      {/* First-viewport framed stage: expansive sky above, editorial typography anchored bottom-centre */}
      <div className="hero-dawn__stage">
        <div className="hero-dawn__content">
          <p className="hero-dawn__eyebrow hero-dawn__in hero-dawn__in--eyebrow">
            <span aria-hidden="true" className="hero-dawn__rule" />
            Student Chapter
            <span aria-hidden="true" className="hero-dawn__rule" />
          </p>

          <h1 id="hero-title" className="hero-dawn__title">
            <span className="hero-dawn__line">
              Society of <em className="hero-dawn__focus">Women</em>
            </span>
            <span className="hero-dawn__line">Engineers</span>
          </h1>

          <p className="hero-dawn__place hero-dawn__in hero-dawn__in--place">
            <span aria-hidden="true" className="hero-dawn__place-dash" />
            MIT-WPU · Pune
            <span aria-hidden="true" className="hero-dawn__place-dash" />
          </p>

          <p className="hero-dawn__tagline hero-dawn__in hero-dawn__in--tagline">
            We&rsquo;re here to{" "}
            <span className="sr-only">{ROTATING_WORDS.join(", ")}</span>
            <span className="hero-dawn__words" aria-hidden="true">
              {/* Invisible sizers preserve width so the centered line never shifts */}
              {ROTATING_WORDS.map((word) => (
                <em key={word} className="hero-dawn__sizer">
                  {word}
                </em>
              ))}
              <em>
                <Typewriter
                  text={ROTATING_WORDS}
                  speed={90}
                  deleteSpeed={50}
                  waitTime={1600}
                  cursorChar=""
                  cursorClassName="hero-dawn__caret"
                />
              </em>
            </span>
          </p>

          <div className="hero-dawn__cta hero-dawn__in hero-dawn__in--cta">
            <Link href="/contact" className="hero-dawn__btn">
              Join the Community
            </Link>
            <a
              href="#newsletter"
              className="hero-dawn__btn"
              onClick={(e) => {
                if (scrollToSection("newsletter")) e.preventDefault();
              }}
            >
              Newsletter
            </a>
          </div>
        </div>

        {/* Thin scroll cue: hints that the scene continues, fades as scrolling starts */}
        <span className="hero-dawn__cue" aria-hidden="true" />
      </div>

      {/* Seamless sunrise-to-daylight atmospheric corridor melting cleanly into pure white */}
      <div className="hero-dawn__transition" aria-hidden="true" />
    </section>
  );
}
