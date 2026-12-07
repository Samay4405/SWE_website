"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar } from "lucide-react";

export interface ShowcaseEvent {
  id: string;
  title: string;
  dateDisplay: string;
  coverImage: string;
  description: string;
}

export const showcaseEvents: ShowcaseEvent[] = [
  {
    id: "orientation-2025",
    title: "SWE Orientation 2025",
    dateDisplay: "AUGUST 2025",
    coverImage: "/images/events/orientation-2025.jpg",
    description:
      "An inspiring chapter welcome that introduced new engineering students to the mission, values, and community of the Society of Women Engineers at MIT-WPU. The orientation highlighted upcoming technical workshops, hackathons, and networking sessions, offering attendees a comprehensive roadmap of opportunities to build technical skills, explore leadership roles, and connect with peer mentors.",
  },
  {
    id: "icebreaker-batch-ceremony-2025",
    title: "Icebreaker & Batch Ceremony",
    dateDisplay: "SEPTEMBER 2025",
    coverImage: "/images/events/icebreaker-batch-ceremony-2025.jpg",
    description:
      "A lively and engaging team gathering organized to build camaraderie and lasting bonds among new recruits and existing chapter members. Through interactive group activities, collaborative challenges, and mentor introductions, attendees connected across disciplines before being officially inducted during the celebratory batch ceremony marking the start of their SWE journey.",
  },
  {
    id: "resq-centre-visit-2025",
    title: "RESQ Centre Visit",
    dateDisplay: "OCTOBER 2025",
    coverImage: "/images/events/resq-centre-visit-2025.jpg",
    description:
      "A community outreach drive to the RESQ Charitable Trust wildlife and animal rehabilitation facility in Pune. Chapter members observed emergency rescue operations, learned about veterinary care protocols for injured wildlife, and engaged with on-ground caretakers, combining social empathy with active community engagement beyond the engineering classroom.",
  },
  {
    id: "jab-swe-met-hackathon-2026",
    title: "SWE Hackathon",
    dateDisplay: "JANUARY 2026",
    coverImage: "/images/events/hackathon-collab.jpg",
    description:
      "A competitive collegiate hackathon challenging multidisciplinary student teams to conceptualize and develop technological solutions addressing real-world women's safety challenges. Over an intensive sprint, participants received direct technical mentorship from senior chapter leads and competed for a ₹20,000 prize pool, delivering working prototypes and pitch presentations.",
  },
  {
    id: "we-local-bengaluru-2026",
    title: "We Local – Bengaluru",
    dateDisplay: "APRIL 2026",
    coverImage: "/images/events/we-local-bengaluru-2026.jpg",
    description:
      "SWE MIT-WPU delegates traveled to Bengaluru to participate in We Local India, the premier annual regional conference for women in engineering and technology. The chapter connected with national and international industry leaders, attended cutting-edge keynote panels, engaged in career-fair sessions, and represented the collegiate community on a national stage.",
  },
  {
    id: "orientation-2026",
    title: "SWE Orientation 2026",
    dateDisplay: "SEPTEMBER 2026",
    coverImage: "/images/events/orientation-2026.jpg",
    description:
      "The flagship annual onboarding session welcoming the newest cohort of engineering students into SWE MIT-WPU. The event presented the chapter's operational verticals, project opportunities, and global SWE benefits, inspiring freshmen and sophomore students to step outside their comfort zones, contribute to active projects, and unlock their potential.",
  },
  {
    id: "icebreaker-2026",
    title: "Icebreaker 2026",
    dateDisplay: "OCTOBER 2026",
    coverImage: "/images/events/icebreaker-batch-ceremony-2025.jpg",
    description:
      "An energetic social gathering bringing together newly joined members and departmental heads through collaborative team games and conversations. Designed to foster an inclusive, welcoming atmosphere, the event enabled members from different academic years to exchange advice, discover shared interests, and build meaningful friendships.",
  },
];

function ShinyEventCard({
  event,
  prefersReducedMotion,
}: {
  event: ShowcaseEvent;
  prefersReducedMotion: boolean | null;
}) {
  return (
    <article className="group relative flex flex-col h-full rounded-2xl p-[1.5px] overflow-hidden transition-all duration-300 hover:-translate-y-1.5">
      {/* ── 1. Animated Continuous Shiny Border Glow ── */}
      <div
        className="absolute -inset-[150%] pointer-events-none transition-opacity duration-300 opacity-75 group-hover:opacity-100"
        style={{
          background:
            "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 65deg, rgba(167, 139, 250, 0.45) 90deg, rgba(216, 180, 254, 0.95) 115deg, #ffffff 125deg, rgba(109, 40, 217, 0.85) 135deg, transparent 160deg, transparent 360deg)",
          animation: prefersReducedMotion
            ? "none"
            : "shinyBorderRotate 5.5s linear infinite",
        }}
        aria-hidden="true"
      />

      {/* ── 2. Subtle Base Border for Clean Definition ── */}
      <div
        className="absolute inset-0 rounded-2xl border border-[#e9e3fb] pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 3. Crisp Inner Card Area ── */}
      <div className="relative z-10 flex flex-col h-full rounded-[14.5px] bg-white overflow-hidden shadow-xs group-hover:shadow-md transition-shadow duration-300">
        {/* Upper Portion: Prominent Event Photograph */}
        <div className="relative w-full aspect-[16/10] overflow-hidden bg-[#f4effc] shrink-0">
          <Image
            src={event.coverImage}
            alt={event.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center select-none transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Lower Portion: Date, Title, and Rich Detailed Description */}
        <div className="flex flex-col flex-1 p-5 sm:p-6 text-left">
          {/* Date Badge */}
          <div className="flex items-center gap-1.5 mb-2.5">
            <Calendar className="size-3.5 text-[#6d28d9] shrink-0" />
            <span
              className="text-xs font-semibold tracking-wider text-[#6d28d9] uppercase"
              style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
            >
              {event.dateDisplay}
            </span>
          </div>

          {/* Event Title */}
          <h3
            className="text-xl sm:text-[22px] font-semibold text-[#1e1033] tracking-tight leading-snug group-hover:text-[#6d28d9] transition-colors duration-200"
            style={{
              fontFamily: "var(--font-display), system-ui, sans-serif",
            }}
          >
            {event.title}
          </h3>

          {/* Detailed Informative Description */}
          <p
            className="mt-3 text-sm sm:text-[0.9375rem] text-[#6b6385] font-light leading-relaxed flex-1"
            style={{
              fontFamily: "var(--font-sans), system-ui, sans-serif",
            }}
          >
            {event.description}
          </p>
        </div>
      </div>
    </article>
  );
}

export function EventsShowcase() {
  const prefersReducedMotion = useReducedMotion();

  const headerVariants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 24, filter: prefersReducedMotion ? "none" : "blur(4px)" },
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.08,
      },
    },
  };

  const cardVariant = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 28,
      scale: prefersReducedMotion ? 1 : 0.985,
      filter: prefersReducedMotion ? "none" : "blur(5px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  return (
    <section
      id="events"
      className="relative w-full bg-transparent overflow-hidden pt-8 sm:pt-12 md:pt-16 pb-20 sm:pb-28 lg:pb-36"
      aria-label="SWE MIT-WPU Events Showcase"
    >
      {/* ── Keyframes for Continuous Smooth Shiny Border Motion ── */}
      <style>{`
        @keyframes shinyBorderRotate {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>

      <div className="container px-4 sm:px-6 lg:px-8 mx-auto max-w-[1300px]">
        {/* ── Section Header with Soft Scroll Reveal ── */}
        <motion.div
          variants={headerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-3xl mx-auto text-center mb-12 sm:mb-16"
        >
          <div className="inline-flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.28em] font-medium text-[#6d28d9] mb-3">
            <span className="w-7 h-[1px] bg-gradient-to-r from-transparent to-[#a78bfa]" />
            <span>Programs &amp; Gatherings</span>
            <span className="w-7 h-[1px] bg-gradient-to-l from-transparent to-[#a78bfa]" />
          </div>
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-[#1e1033] leading-tight"
            style={{
              fontFamily: "var(--font-display), system-ui, sans-serif",
              letterSpacing: "-0.03em",
            }}
          >
            Stories We&apos;ve{" "}
            <span className="font-accent text-[#6d28d9]">Created</span>.
          </h1>
          <p
            className="mt-3 text-sm sm:text-base md:text-lg text-[#6b6385] font-light max-w-2xl mx-auto leading-relaxed"
            style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
          >
            A collection of events, experiences and moments that make our journey memorable.
          </p>
        </motion.div>

        {/* ── Responsive Event Cards Grid with Soft Reveal on Scroll ── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8 items-stretch"
        >
          {showcaseEvents.map((event) => (
            <motion.div key={event.id} variants={cardVariant} className="flex h-full">
              <ShinyEventCard
                event={event}
                prefersReducedMotion={prefersReducedMotion}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}