"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { NavLink } from "@/content/types";
import { scrollToSection } from "@/lib/scrollToSection";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Frosted-glass menu of a page's sections, shown under its navbar link. */
export function NavDropdown({
  link,
  pathname,
  onSelect,
}: {
  link: NavLink;
  pathname: string;
  onSelect: () => void;
}) {
  const reduced = useReducedMotion();

  return (
    // The top padding bridges the gap, so the cursor can travel down without closing it
    <motion.div
      className="absolute left-1/2 top-full z-20 -translate-x-1/2 pt-3"
      initial="closed"
      animate="open"
      exit="closed"
    >
      <motion.ul
        variants={{
          closed: {
            opacity: 0,
            y: reduced ? 0 : -8,
            scale: reduced ? 1 : 0.96,
            transition: { duration: 0.18, ease: "easeIn" },
          },
          open: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 0.38, ease: EASE, staggerChildren: 0.035, delayChildren: 0.04 },
          },
        }}
        className="m-0 min-w-[15rem] origin-top list-none rounded-2xl border border-(--glass-border) bg-(--glass) p-2 shadow-[0_24px_60px_-18px_rgb(var(--shadow-color)/0.32),inset_0_1px_0_rgb(255_255_255/0.08)] ring-1 ring-accent-ink/10 backdrop-blur-2xl backdrop-saturate-150"
      >
        {link.sections?.map((section) => (
          <motion.li
            key={section.id}
            variants={{
              closed: { opacity: 0, y: reduced ? 0 : -4 },
              open: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
            }}
          >
            <Link
              href={`${link.href}#${section.id}`}
              onClick={(e) => {
                onSelect();
                if (pathname === link.href && scrollToSection(section.id)) e.preventDefault();
              }}
              className="group/item flex items-center justify-between gap-6 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-[0.85rem] tracking-[0.02em] text-ink-soft no-underline outline-none transition-colors duration-200 hover:bg-accent-ink/10 hover:text-ink focus-visible:bg-accent-ink/10 focus-visible:text-ink"
            >
              {section.label}
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 -translate-x-1 text-accent-ink opacity-0 transition-all duration-300 group-hover/item:translate-x-0 group-hover/item:opacity-100 group-focus-visible/item:translate-x-0 group-focus-visible/item:opacity-100"
              />
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </motion.div>
  );
}
