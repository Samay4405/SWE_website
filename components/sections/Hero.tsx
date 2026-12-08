"use client";

import Link from "next/link";
import { Typewriter } from "@/components/ui/Typewriter";
import { HeroImageTrail } from "./HeroImageTrail";
import "./Hero.css";

const ROTATING_WORDS = ["lead", "collaborate", "network", "innovate", "build", "inspire"];

export function Hero() {
  return (
    <section className="hero-net" aria-labelledby="hero-title">
      {/* Soft colour washes, faint dot grid */}
      <div className="hero-net__wash" aria-hidden="true" />
      <div className="hero-net__dots" aria-hidden="true" />
      <HeroImageTrail />

      <div className="hero-net__content">
        <p className="hero-net__eyebrow hero-net__in" style={{ animationDelay: "0.05s" }}>
          <span aria-hidden="true" className="hero-net__rule" />
          Student Chapter
          <span aria-hidden="true" className="hero-net__rule" />
        </p>

        <h1 id="hero-title" className="hero-net__title hero-net__in" style={{ animationDelay: "0.15s" }}>
          Society of <em>Women</em> Engineers
        </h1>

        <p className="hero-net__place hero-net__in" style={{ animationDelay: "0.3s" }}>
          MIT-WPU · Pune
        </p>

        <p className="hero-net__tagline hero-net__in" style={{ animationDelay: "0.42s" }}>
          We&rsquo;re here to{" "}
          <span className="sr-only">{ROTATING_WORDS.join(", ")}</span>
          <span className="hero-net__words" aria-hidden="true">
            {/* Invisible copies hold the width of the longest word, so the line never shifts */}
            {ROTATING_WORDS.map((word) => (
              <em key={word} className="hero-net__sizer">
                {word}|
              </em>
            ))}
            <em>
              <Typewriter text={ROTATING_WORDS} speed={90} deleteSpeed={50} waitTime={1600} cursorChar="|" />
            </em>
          </span>
        </p>

        <div className="hero-net__cta hero-net__in" style={{ animationDelay: "0.55s" }}>
          <Link href="/contact" className="hero-net__btn hero-net__btn--solid">
            Join the community
          </Link>
          <Link href="/events" className="hero-net__btn hero-net__btn--ghost">
            Explore events
          </Link>
        </div>
      </div>
    </section>
  );
}
