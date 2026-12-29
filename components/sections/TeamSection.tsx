"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CylindricalTeamCarousel } from "@/components/team/CylindricalTeamCarousel";
import { coreTeamMembers, headsTeamMembers } from "@/content/teamData";

export function TeamSection() {
  const prefersReducedMotion = useReducedMotion();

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
      id="team"
      className="relative w-full bg-transparent text-ink overflow-x-clip pt-8 sm:pt-12 md:pt-16 pb-12 max-md:pb-10 sm:pb-16 md:pb-20"
      aria-label="SWE MIT-WPU Team Showcase"
    >
      <div className="mx-auto w-full max-w-[1340px] px-6 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="mb-8 sm:mb-12 text-center max-md:text-left font-semibold tracking-tight text-ink"
          style={{
            fontFamily: "var(--font-display), system-ui, sans-serif",
            letterSpacing: "-0.03em",
          }}
        >
          <h1 className="text-[2rem] sm:text-4xl md:text-5xl font-semibold tracking-tight text-ink">
            The <span className="font-accent">Minds</span> Behind SWE.
          </h1>
          <p className="mt-3 text-base font-light leading-relaxed tracking-normal text-ink-soft sm:text-lg">
            A team driven by passion, united by purpose and inspired to make a
            difference.
          </p>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════════
            SECTION 1 — CORE TEAM (Premium Two-Column Editorial Layout)
           ═══════════════════════════════════════════════════════════════ */}
        <div id="core" className="scroll-mt-16 md:scroll-mt-18 relative min-h-[calc(100svh-120px)] max-md:min-h-0 max-md:py-6 flex flex-col justify-center py-8 sm:py-12 md:py-16">
          <div className="grid -translate-y-2 grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 xl:gap-14 items-center">
            {/* ── LEFT SIDE — TEXT CONTENT (~35% Width) ── */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-4 xl:col-span-4 flex flex-col justify-center text-center max-md:text-left max-w-md lg:max-w-none mx-auto max-md:mx-0 lg:mx-0 w-full"
            >
              {/* Core Team Heading */}
              <h2
                className="text-[1.75rem] sm:text-5xl md:text-5xl lg:text-[3.4rem] xl:text-[3.8rem] font-semibold tracking-tight text-ink leading-[1.08]"
                style={{
                  fontFamily: "var(--font-display), system-ui, sans-serif",
                  letterSpacing: "-0.03em",
                }}
              >
                The <span className="font-accent">Core</span>
              </h2>

              {/* Directly Underneath: Introductory Description */}
              <p
                className="mt-6 sm:mt-7 text-sm sm:text-base leading-relaxed text-ink-soft font-light"
                style={{
                  fontFamily: "var(--font-sans), system-ui, sans-serif",
                }}
              >
                The foundation of SWE, shaping its vision and bringing every
                initiative to life through thoughtful planning, collaboration
                and creativity. They work behind the scenes to build a
                community where ideas turn into actions.
              </p>
            </motion.div>

            {/* ── RIGHT SIDE — 3D CAROUSEL (~65% Width) ── */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="lg:col-span-8 xl:col-span-8 w-full relative flex items-center justify-center overflow-x-clip overflow-y-visible"
            >
              <CylindricalTeamCarousel
                members={coreTeamMembers}
                size="compact"
              />
            </motion.div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            SECTION 2 — THE HEADS (Premium Two-Column Editorial Layout)
           ═══════════════════════════════════════════════════════════════ */}
        <div id="heads" className="scroll-mt-16 md:scroll-mt-18 relative min-h-[calc(100svh-140px)] max-md:min-h-0 max-md:py-6 flex flex-col justify-center py-8 sm:py-12 md:py-16">
          <div className="grid -translate-y-2 grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 xl:gap-14 items-center">
            {/* ── LEFT SIDE — TEXT CONTENT (~35% Width) ── */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-4 xl:col-span-4 flex flex-col justify-center text-center max-md:text-left max-w-md lg:max-w-none mx-auto max-md:mx-0 lg:mx-0 w-full"
            >
              {/* The Heads Heading */}
              <h2
                className="text-[1.75rem] sm:text-5xl md:text-5xl lg:text-[3.4rem] xl:text-[3.8rem] font-semibold tracking-tight text-ink leading-[1.08]"
                style={{
                  fontFamily: "var(--font-display), system-ui, sans-serif",
                  letterSpacing: "-0.03em",
                }}
              >
                The <span className="font-accent">Heads</span>
              </h2>

              {/* Directly Underneath: Introductory Description */}
              <p
                className="mt-6 sm:mt-7 text-sm sm:text-base leading-relaxed text-ink-soft font-light"
                style={{
                  fontFamily: "var(--font-sans), system-ui, sans-serif",
                }}
              >
                The leaders driving each department forward, turning ideas into
                meaningful initiatives. Through teamwork, mentorship and
                shared responsibility, they guide their teams, create
                opportunities and keep the SWE community growing.
              </p>

            </motion.div>

            {/* ── RIGHT SIDE — 3D CAROUSEL (~65% Width) ── */}
            <motion.div
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="lg:col-span-8 xl:col-span-8 w-full relative flex items-center justify-center overflow-x-clip overflow-y-visible"
            >
              <CylindricalTeamCarousel
                members={headsTeamMembers}
                size="heads"
                perspectiveReferenceCount={coreTeamMembers.length}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
