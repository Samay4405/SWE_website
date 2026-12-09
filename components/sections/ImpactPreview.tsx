"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { alumniStories, type AlumniStory } from "@/content/alumniStories";

/* ─────────────────────────────────────────────────────────────
   IMPACT SECTION — "STORIES THAT STAY" (Alumnae Testimonials)
   Horizontal Editorial / Magazine Layout:
   - Author profile with large circular photograph on the left.
   - Author full name and designation/role directly underneath.
   - Complete testimonial text occupying the remaining width on the right.
   - Clean, open editorial typography without boxes, cards, or borders.
   - Subtle minimal divider between the two testimonials.
   ───────────────────────────────────────────────────────────── */

function EditorialTestimonialRow({
  story,
}: {
  story: AlumniStory;
}) {
  const paragraphs = Array.isArray(story.testimonial)
    ? story.testimonial
    : [story.testimonial];

  return (
    <article className="flex flex-col md:flex-row items-center md:items-start w-full">
      {/* ── Left Column: Author Identity ── */}
      <div className="w-full md:w-64 lg:w-72 xl:w-80 shrink-0 flex flex-col items-center md:items-start text-center md:text-left">
        {/* Large Circular Profile Photograph */}
        <div className="relative size-32 sm:size-36 md:size-40 lg:size-44 rounded-full overflow-hidden shrink-0 shadow-sm border border-[#E5DFEF] dark:border-line bg-[#F2EFF7] dark:bg-surface-2">
          {story.photograph ? (
            <Image
              src={story.photograph}
              alt={`Portrait of ${story.name}`}
              fill
              sizes="(max-width: 768px) 144px, (max-width: 1024px) 160px, 176px"
              className="object-cover object-top select-none"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-full items-center justify-center bg-gradient-to-br from-[#6538A5] to-[#A78BDA] text-3xl sm:text-4xl font-semibold tracking-wider text-white select-none"
              style={{
                fontFamily: "var(--font-display), system-ui, sans-serif",
              }}
            >
              {story.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
            </span>
          )}
        </div>

        {/* Full Name */}
        <h3
          className="mt-5 sm:mt-6 text-xl sm:text-2xl font-semibold text-ink tracking-tight leading-snug"
          style={{
            fontFamily: "var(--font-display), system-ui, sans-serif",
          }}
        >
          {story.name}
        </h3>

        {/* Designation / Role in SWE */}
        <p
          className="mt-2 text-xs sm:text-sm font-medium text-accent-ink tracking-normal leading-relaxed"
          style={{
            fontFamily: "var(--font-sans), system-ui, sans-serif",
          }}
        >
          {story.tenure}
        </p>
      </div>

      {/* ── Right Column: Complete Testimonial Text ── */}
      <div className="flex-1 min-w-0 mt-8 md:mt-0 md:pl-10 lg:pl-16 xl:pl-20 text-left">
        <div
          className="space-y-4 sm:space-y-5 text-base sm:text-[1.05rem] md:text-[1.1rem] leading-[1.8] sm:leading-[1.85] text-[#3d3752] dark:text-ink/85 font-normal"
          style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
        >
          {paragraphs.map((paragraph, index) => (
            <p key={index}>
              {index === 0 && (
                <span className="text-xl sm:text-2xl font-serif text-accent-ink leading-none mr-1 select-none">
                  &ldquo;
                </span>
              )}
              {paragraph}
              {index === paragraphs.length - 1 && (
                <span className="text-xl sm:text-2xl font-serif text-accent-ink leading-none ml-1 select-none">
                  &rdquo;
                </span>
              )}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
}

export function ImpactPreview() {
  const prefersReducedMotion = useReducedMotion();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const fadeUpVariant = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 28,
      filter: prefersReducedMotion ? "none" : "blur(4px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  return (
    <section
      id="impact"
      className="relative w-full bg-transparent overflow-hidden pt-8 sm:pt-12 md:pt-16 pb-20 sm:pb-28 lg:pb-36"
      aria-label="Stories That Stay — Alumnae Testimonials"
    >
      <div className="container px-4 sm:px-6 lg:px-8 mx-auto max-w-[1200px]">
        {/* ── Section Heading: Centered with Generous Breathing Space ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-3xl mx-auto text-center mb-12 sm:mb-16"
        >
          {/* Heading */}
          <motion.h1
            variants={fadeUpVariant}
            className="mb-4 text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-ink leading-[1.08]"
            style={{
              fontFamily: "var(--font-display), system-ui, sans-serif",
              letterSpacing: "-0.025em",
            }}
          >
            Stories That{" "}
            <span className="font-accent text-accent-ink">Stay</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeUpVariant}
            className="text-base sm:text-lg lg:text-xl text-ink-soft tracking-tight font-light leading-relaxed max-w-2xl mx-auto"
            style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
          >
            A collection of voices, experiences and heartfelt words from the people who make SWE special.
          </motion.p>
        </motion.div>

        {/* ── Editorial Testimonials Flow: Each row softly appears on scroll ── */}
        <div className="flex flex-col">
          {alumniStories.map((story, index) => (
            <motion.div
              key={story.id}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={fadeUpVariant}
            >
              <EditorialTestimonialRow story={story} />
              {index < alumniStories.length - 1 && (
                <div
                  className="w-full h-px bg-line my-14 sm:my-20 lg:my-24"
                  aria-hidden="true"
                />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}