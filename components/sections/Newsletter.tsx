"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "./Newsletter.css";

interface Story {
  id: string;
  title: string;
  status: string;
  description: string;
  /** Without a photo, a purple card with the SWE logo and the title shows instead */
  photo?: string;
  alt?: string;
  /** How the photo is cropped, and optionally how it is cropped on phones */
  focus?: string;
  phoneFocus?: string;
}

/* The news, in the order it appears */
const STORIES: Story[] = [
  {
    id: "cummins-collab",
    title: "SWE × Cummins",
    status: "Coming soon",
    description:
      "We're teaming up with Cummins once again. Something good is in the works for our community, and we can't wait to share it with you.",
    photo: "/images/gallery/community/GMC17012026_091857.jpg",
    alt: "SWE MIT-WPU members together on a community outreach visit",
    focus: "50% 60%",
  },
  {
    // To add the photo: put it in public/images/events and set photo and alt here
    id: "jab-swe-met-2027",
    title: "JAB SWE MET 2027",
    status: "Coming soon",
    description:
      "JAB SWE MET is on its way back for 2027. We're keeping the details under wraps for now, so watch this space for the big reveal.",
  },
];

const AUTOPLAY_MS = 5000;

export function Newsletter() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const count = STORIES.length;
  const story = STORIES[index];

  /* Choosing a story by hand stops the autoplay */
  const step = (by: number) => {
    setAutoplay(false);
    setIndex((i) => (i + by + count) % count);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay || !inView || reducedMotion) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoplay, inView, reducedMotion, count]);

  /* Current photo in front; its neighbours tilt out behind it */
  const position = (i: number) => {
    const offset = (i - index + count) % count;
    if (offset === 0) return "is-active";
    if (offset === 1) return "is-right";
    if (offset === count - 1) return "is-left";
    return "is-hidden";
  };

  // Soft reveal as the section scrolls into view (once): the heading, then the story
  const reveal = (delay: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.25 },
          transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section
      ref={sectionRef}
      id="newsletter"
      className="news"
      aria-roledescription="carousel"
      aria-labelledby="news-title"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
    >
      <motion.header className="news__header" {...reveal(0)}>
        <h2 id="news-title" className="news__heading">
          The SWE <em>Scoop</em>
        </h2>
        <p className="news__intro">
          A little update on big ideas, upcoming events, and everything happening in our engineering community.
        </p>
      </motion.header>

      <motion.div className="news__grid" {...reveal(0.14)}>
        <div className="news__photos">
          {STORIES.map(({ id, title, photo, alt, focus = "50% 50%", phoneFocus = focus }, i) => (
            <div
              key={id}
              className={`news__photo ${position(i)}`}
              style={{ "--focus": focus, "--phone-focus": phoneFocus } as CSSProperties}
              aria-hidden={i !== index}
            >
              {photo && (
                <Image
                  className="news__image"
                  src={photo}
                  alt={alt ?? title}
                  fill
                  sizes="(max-width: 860px) 90vw, 600px"
                  style={{ objectFit: "cover" }}
                />
              )}
              <div className={photo ? "news__brand" : "news__brand news__brand--card"}>
                <Image src="/images/hero/swe-gear-logo.png" alt="SWE" width={438} height={187} className="news__logo" />
                {!photo && <span aria-hidden="true">{title}</span>}
              </div>
            </div>
          ))}
        </div>

        <div className="news__content">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={story.id}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <h3 className="news__name">{story.title}</h3>
              <p className="news__meta">{story.status}</p>
              <p className="news__desc">
                {story.description.split(" ").map((word, i) => (
                  <span key={i}>
                    <motion.span
                      className="news__word"
                      initial={reducedMotion ? false : { filter: "blur(10px)", opacity: 0, y: 5 }}
                      animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, ease: "easeInOut", delay: 0.025 * i }}
                    >
                      {word}
                    </motion.span>{" "}
                  </span>
                ))}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="news__arrows">
            <button type="button" className="news__arrow" aria-label="Previous story" onClick={() => step(-1)}>
              <ArrowLeft aria-hidden="true" />
            </button>
            <button type="button" className="news__arrow" aria-label="Next story" onClick={() => step(1)}>
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
