"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "cn";
import { EventTextCover } from "@/components/events/EventTextCover";

export interface ShowcaseEvent {
  id: string;
  title: string;
  dateDisplay: string;
  /** A photo, or coverText to show the name on an off-white card instead */
  coverImage?: string;
  coverText?: { lead: string; accent: string };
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
    title: "JAB SWE MET Hackathon",
    dateDisplay: "JANUARY 2026",
    coverText: { lead: "JAB SWE MET", accent: "Hackathon" },
    description:
      "A competitive collegiate hackathon, organized in collaboration with Yashoda AI, challenging multidisciplinary student teams to conceptualize and develop technological solutions addressing real-world women's safety challenges. Over an intensive sprint, participants received direct technical mentorship from senior chapter leads and competed for a ₹20,000 prize pool, delivering working prototypes and pitch presentations.",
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

/** Gentler curve for the scroll reveals: slow start, long soft landing */
const SOFT = [0.25, 0.1, 0.25, 1] as const;

/** Gear size in px */
const GEAR = 18;
/** Fraction of true rolling speed: full rolling spins too fast to be easy on the eyes */
const ROLL = 0.22;

/** Small gear in the spirit of the SWE logo: six rounded teeth, open centre */
function TimelineGear({ size = GEAR }: { size?: number }) {
  const teeth = Array.from({ length: 6 }, (_, i) => i * 60);
  const maskId = `tl-gear-hole-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} aria-hidden="true" className="block">
      <defs>
        <mask id={maskId}>
          <rect x="-12" y="-12" width="24" height="24" fill="#fff" />
          <circle r="3.4" fill="#000" />
        </mask>
      </defs>
      {/* Page colour behind the hole so the line doesn't show through the centre */}
      <circle r="4" fill="var(--bg, #fff)" />
      <g mask={`url(#${maskId})`} fill="currentColor">
        <circle r="7.6" />
        {teeth.map((a) => (
          <rect key={a} x="-2.7" y="-11.4" width="5.4" height="6" rx="1.5" transform={`rotate(${a})`} />
        ))}
      </g>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   One timeline row. Even rows: photo left, text right (left-aligned).
   Odd rows: text left (right-aligned), photo right. On small screens
   everything stacks to the right of a left-hand spine.
   ───────────────────────────────────────────────────────────── */
function TimelineRow({
  event,
  index,
  reduced,
  passed,
}: {
  event: ShowcaseEvent;
  index: number;
  reduced: boolean;
  /** The rolling gear has gone past this checkpoint: it turns into a gear too */
  passed: boolean;
}) {
  const photoLeft = index % 2 === 0;
  const [month, year] = event.dateDisplay.split(" ");

  // Soft reveals: a gentle fade with a small drift and a light blur clearing
  const photoReveal = {
    hidden: reduced
      ? { opacity: 0 }
      : { opacity: 0, y: 18, scale: 0.985, filter: "blur(6px)" },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: { duration: reduced ? 0.4 : 1.4, ease: SOFT },
    },
  };
  const textReveal = {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: reduced ? 0.4 : 1.3, ease: SOFT, delay: reduced ? 0 : 0.22 },
    },
  };

  const photo = (
    <motion.div
      variants={photoReveal}
      className="tl-photo group relative w-full overflow-hidden rounded-[22px] shadow-[0_24px_60px_-28px_rgba(76,29,149,0.45)]"
    >
      <div className="relative aspect-[4/3] w-full">
        {event.coverText && <EventTextCover {...event.coverText} />}
        {event.coverImage && (
          <>
            <Image
              src={event.coverImage}
              alt={event.title}
              fill
              sizes="(max-width: 768px) 100vw, 46vw"
              className={cn(
                "object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04] select-none",
                event.id === "we-local-bengaluru-2026" && "max-md:object-[50%_22%]",
              )}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a1033]/35 via-transparent to-transparent" />
          </>
        )}
        <div className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-black/5 dark:ring-white/10" />
      </div>
    </motion.div>
  );

  const text = (
    <motion.div
      variants={textReveal}
      className={cn(
        "relative text-left",
        photoLeft ? "md:text-left" : "md:text-right"
      )}
    >
      {/* Large faint year behind the date, the "chapter number" of the story */}
      <span
        aria-hidden="true"
        className={cn(
          "tl-year hidden md:block pointer-events-none absolute -top-10 select-none text-[5.5rem] leading-none font-semibold tracking-tighter",
          photoLeft ? "left-0" : "left-0 md:left-auto md:right-0"
        )}
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
      >
        {year}
      </span>

      <p
        className="relative text-[11px] max-md:text-[12px] font-semibold uppercase tracking-[0.22em] text-accent-ink"
        style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
      >
        {month} <span className="opacity-60">·</span> {year}
      </p>
      <h3
        className="relative mt-2.5 text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-ink leading-snug"
        style={{ fontFamily: "var(--font-display), system-ui, sans-serif", letterSpacing: "-0.02em" }}
      >
        {event.title}
      </h3>
      <div
        aria-hidden="true"
        className={cn(
          "relative mt-4 h-px w-14 bg-gradient-to-r from-accent-ink/70 to-transparent",
          !photoLeft && "md:ml-auto md:bg-gradient-to-l"
        )}
      />
      <p
        className="relative mt-4 text-[15px] leading-[1.8] font-light text-ink-soft"
        style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
      >
        {event.description}
      </p>
    </motion.div>
  );

  return (
    <motion.li
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      className="relative grid grid-cols-[28px_1fr] md:grid-cols-[1fr_88px_1fr] gap-x-5 md:gap-x-0 items-center"
    >
      {/* Checkpoint on the spine: a ring until the rolling gear passes, then a gear */}
      <div className="relative row-span-2 md:row-span-1 md:col-start-2 md:row-start-1 flex h-full justify-center self-stretch md:self-center md:h-auto">
        <span data-tl-node className="relative mt-2 md:mt-0 flex size-4 items-center justify-center">
          <span
            className={cn(
              "tl-node absolute inset-0 flex items-center justify-center rounded-full transition-[opacity,transform] duration-700 ease-out",
              passed ? "opacity-0 scale-50" : "opacity-100 scale-100"
            )}
          >
            <span className="tl-node__core size-1.5 rounded-full" />
          </span>
          <span
            className={cn(
              "tl-node-gear absolute left-1/2 top-1/2 -ml-[8px] -mt-[8px] transition-[opacity,transform] duration-700 ease-out",
              passed ? "opacity-100 scale-100" : "opacity-0 scale-50"
            )}
            style={{ rotate: `${index * 17}deg` }}
          >
            <TimelineGear size={16} />
          </span>
        </span>
      </div>

      {/* Photo + text, swapping sides each row on desktop */}
      <div
        className={cn(
          "col-start-2 md:row-start-1",
          photoLeft ? "md:col-start-1 md:pr-6 lg:pr-10" : "md:col-start-3 md:pl-6 lg:pl-10"
        )}
      >
        {photo}
      </div>
      <div
        className={cn(
          "col-start-2 mt-8 md:mt-0 md:row-start-1",
          photoLeft ? "md:col-start-3 md:pl-6 lg:pl-10" : "md:col-start-1 md:pr-6 lg:pr-10"
        )}
      >
        {text}
      </div>
    </motion.li>
  );
}

export function EventsShowcase() {
  const reduced = !!useReducedMotion();
  const trackRef = useRef<HTMLOListElement>(null);

  // The spine draws itself as you scroll: its tip sits at the middle of the screen
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 55%", "end 55%"],
  });
  // Soft spring so the line and gear glide rather than snap to the scroll position
  const progress = useSpring(scrollYProgress, { stiffness: 45, damping: 20, mass: 0.8 });
  const tipTop = useTransform(progress, (v) => `${(v * 100).toFixed(3)}%`);

  // Track height and each checkpoint's centre (px from the top of the track)
  const [trackH, setTrackH] = useState(0);
  const nodeYs = useRef<number[]>([]);
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      setTrackH(el.offsetHeight);
      const top = el.getBoundingClientRect().top;
      nodeYs.current = Array.from(el.querySelectorAll<HTMLElement>("[data-tl-node]")).map((n) => {
        const r = n.getBoundingClientRect();
        return r.top + r.height / 2 - top;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Gentle roll: a fraction of true rolling so it turns calmly as it travels
  const gearTurn = useTransform(progress, (v) => ((v * trackH) / (GEAR / 2)) * (180 / Math.PI) * ROLL);

  // Checkpoints passed; the gear pulses once each time it reaches a new one
  const [passedCount, setPassedCount] = useState(0);
  const passedRef = useRef(0);
  const pulse = useMotionValue(1);
  const glow = useMotionValue(0);
  useMotionValueEvent(progress, "change", (v) => {
    const tip = v * trackH;
    const count = nodeYs.current.filter((y) => tip >= y - 1).length;
    if (count === passedRef.current) return;
    if (count > passedRef.current) {
      animate(pulse, [1, 1.45, 1], { duration: 0.9, ease: "easeInOut" });
      animate(glow, [0, 1, 0], { duration: 1.1, ease: "easeInOut" });
    }
    passedRef.current = count;
    setPassedCount(count);
  });

  return (
    <section
      id="events"
      className="relative w-full bg-transparent overflow-hidden pt-8 sm:pt-12 md:pt-16 pb-24 max-md:pb-16 sm:pb-32 lg:pb-40"
      aria-label="SWE MIT-WPU Events Timeline"
    >
      <style>{`
        .tl-year {
          color: transparent;
          -webkit-text-stroke: 1px rgba(124, 58, 237, 0.14);
          transform: translateY(-6px);
        }
        .dark .tl-year { -webkit-text-stroke-color: rgba(196, 181, 253, 0.12); }
        .tl-node {
          background: var(--bg, #fff);
          box-shadow: 0 0 0 1.5px rgba(124, 58, 237, 0.55), 0 0 0 6px rgba(124, 58, 237, 0.08);
        }
        .tl-node__core { background: #7c3aed; box-shadow: 0 0 10px 2px rgba(167, 139, 250, 0.8); }
        .dark .tl-node { box-shadow: 0 0 0 1.5px rgba(196, 181, 253, 0.6), 0 0 0 6px rgba(167, 139, 250, 0.1); }
        .dark .tl-node__core { background: #c4b5fd; }
        .tl-spine {
          background: linear-gradient(180deg, transparent, rgba(124, 58, 237, 0.16) 6%, rgba(124, 58, 237, 0.16) 94%, transparent);
        }
        .dark .tl-spine {
          background: linear-gradient(180deg, transparent, rgba(196, 181, 253, 0.14) 6%, rgba(196, 181, 253, 0.14) 94%, transparent);
        }
        .tl-trail { background: linear-gradient(180deg, rgba(167, 139, 250, 0) 0%, #a78bfa 55%, #7c3aed 100%); }
        .tl-gear {
          width: ${GEAR}px; height: ${GEAR}px; margin: -${GEAR / 2}px 0 0 -${GEAR / 2}px;
          color: #7c3aed;
          filter: drop-shadow(0 0 6px rgba(167, 139, 250, 0.55));
        }
        .dark .tl-gear { color: #a78bfa; filter: drop-shadow(0 0 7px rgba(167, 139, 250, 0.45)); }
        .tl-gear__halo {
          position: absolute; inset: -14px; border-radius: 9999px;
          background: radial-gradient(circle, rgba(167, 139, 250, 0.45) 0%, rgba(167, 139, 250, 0) 70%);
        }
        .tl-node-gear { color: #8b5cf6; }
        .dark .tl-node-gear { color: #a78bfa; }
      `}</style>

      <div className="mx-auto max-w-[1180px] px-6 sm:px-8 lg:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: reduced ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.2, ease: SOFT }}
          className="max-w-3xl mx-auto text-center max-md:text-left max-md:mb-10 mb-16 sm:mb-24"
        >
          <h1
            className="text-[2rem] sm:text-4xl md:text-5xl font-semibold tracking-tight text-ink leading-tight"
            style={{
              fontFamily: "var(--font-display), system-ui, sans-serif",
              letterSpacing: "-0.03em",
            }}
          >
            Stories We&apos;ve{" "}
            <span className="font-accent text-accent-ink">Created</span>
          </h1>
          <p
            className="mt-3 text-sm sm:text-base md:text-lg text-ink-soft font-light max-w-2xl mx-auto max-md:mx-0 leading-relaxed"
            style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
          >
            A collection of events, experiences and moments that make our journey memorable.
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Spine: faint full line, the drawn trail, and the gear rolling at its tip */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-[14px] md:left-1/2 w-px -translate-x-1/2 z-20"
          >
            <div className="tl-spine absolute inset-0" />
            {!reduced && (
              <>
                <motion.div
                  className="tl-trail absolute left-0 top-0 w-full origin-top"
                  style={{ height: tipTop }}
                />
                <motion.div className="tl-gear absolute left-1/2" style={{ top: tipTop }}>
                  <motion.span className="tl-gear__halo" style={{ opacity: glow }} />
                  <motion.div style={{ rotate: gearTurn, scale: pulse }} className="relative size-full">
                    <TimelineGear />
                  </motion.div>
                </motion.div>
              </>
            )}
          </div>

          <ol ref={trackRef} className="relative flex flex-col gap-20 sm:gap-24 md:gap-28">
            {showcaseEvents.map((event, i) => (
              <TimelineRow
                key={event.id}
                event={event}
                index={i}
                reduced={reduced}
                passed={!reduced && i < passedCount}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
