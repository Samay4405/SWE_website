"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { timelineEventsData } from "@/content/timelineEvents";
import "./Newsletter.css";

/* Which events appear, in order. Name, description, date and photo come from
   content/timelineEvents.ts; `focus` sets how the photo is cropped, `phoneFocus` how it is cropped on phones. */
const STORIES = [
  { id: "orientation-2026", place: "MIT-WPU, Pune", focus: "50% 50%" },
  { id: "we-local-bengaluru-2026", place: "Bengaluru", focus: "50% 36%", phoneFocus: "50% 22%" },
  { id: "resq-centre-visit-2025", place: "RESQ Charitable Trust", focus: "50% 50%" },
].flatMap((story) => {
  const event = timelineEventsData.find((e) => e.id === story.id);
  return event ? [{ ...story, event }] : [];
});

const AUTOPLAY_MS = 5000;

export function Newsletter() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const count = STORIES.length;
  const { event, place } = STORIES[index];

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

  /* Centre photo in front; the other two tilt out behind it */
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
          {STORIES.map(({ id, focus, phoneFocus, event: item }, i) => (
            <div
              key={id}
              className={`news__photo ${position(i)}`}
              style={{ "--focus": focus, "--phone-focus": phoneFocus ?? focus } as CSSProperties}
              aria-hidden={i !== index}
            >
              <Image
                src={item.coverImage}
                alt={item.title}
                fill
                sizes="(max-width: 860px) 90vw, 600px"
                style={{ objectFit: "cover" }}
              />
            </div>
          ))}
        </div>

        <div className="news__content">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <h3 className="news__name">{event.title}</h3>
              <p className="news__meta">
                <span>{event.dateDisplay.toLowerCase()}</span> · {place}
              </p>
              <p className="news__desc">
                {event.description.split(" ").map((word, i) => (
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
