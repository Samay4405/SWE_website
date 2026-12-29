"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { navLinks } from "@/content/navigation";
import { MobileDrawer } from "./MobileDrawer";
import { NavDropdown } from "./NavDropdown";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const [elementFocused, setElementFocused] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  const closeTimer = useRef<number | undefined>(undefined);

  const handleHoverButton = (index: number | null) => {
    window.clearTimeout(closeTimer.current);
    setElementFocused(index);
  };

  /* A short grace period so the dropdown doesn't snap shut on a stray movement */
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setElementFocused(null), 140);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!isHome) {
      setIsScrolled(true);
      return;
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isHome]);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (href === "/" && isHome) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    },
    [isHome]
  );

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  const onDarkHero = isHome && !isScrolled;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out border-b",
          onDarkHero
            ? "border-transparent"
            : "border-line/60"
        )}
      >
        {/* Bar background on its own layer: a backdrop filter on the header itself
            would stop the dropdown from blurring the page behind it */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 transition-all duration-300 ease-in-out"
          style={{
            backgroundColor:
              onDarkHero ? "transparent" : "var(--glass)",
            backdropFilter: onDarkHero ? "none" : "blur(12px)",
            WebkitBackdropFilter: onDarkHero ? "none" : "blur(12px)",
          }}
        />
        {/* Full-width container: extreme left logo, centered links, extreme right CTA */}
        <nav className="w-full px-6 sm:px-6 md:px-5 lg:px-8 flex items-center justify-between h-16 md:h-18">
          {/* ── LEFT: Supplied SWE Logo at extreme left ── */}
          <div className="flex-1 md:flex-none lg:flex-1 flex justify-start items-center">
            <Link
              href="/"
              onClick={(e) => handleNavClick(e, "/")}
              className="flex max-md:min-h-11 shrink-0 items-center gap-2.5 group focus:outline-hidden"
              aria-label="SWE MIT-WPU Home"
            >
              <div className="relative h-7 sm:h-8 lg:h-9 flex items-center">
                <Image
                  src="/images/hero/swe-gear-logo.png"
                  alt="Society of Women Engineers Logo"
                  width={112}
                  height={48}
                  className={cn(
                    "h-6 sm:h-7 lg:h-8 w-auto object-contain transition-all duration-300 select-none",
                    onDarkHero
                      ? "brightness-0 invert opacity-90 group-hover:opacity-100"
                      : "opacity-85 group-hover:opacity-100 dark:brightness-0 dark:invert dark:opacity-90"
                  )}
                  priority
                />
              </div>
              <span
                className={cn(
                  // Nudged down to sit on the "swe" wordmark's centre line (the gear
                  // rises above it, so the image box centre reads too high).
                  "font-heading font-semibold text-xs lg:text-sm leading-none tracking-widest uppercase whitespace-nowrap transition-colors duration-300 border-l pl-2.5 py-0.5 select-none translate-y-[3px] sm:translate-y-[4px] lg:translate-y-[5px]",
                  onDarkHero
                    ? "border-white/25 text-white/80 group-hover:text-white"
                    : "border-line-strong text-ink-soft group-hover:text-ink"
                )}
              >
                MIT-WPU
              </span>
            </Link>
          </div>

          {/* ── CENTRE: Navigation links with translucent purple hover highlight ── */}
          <div
            className="hidden md:flex items-center justify-center gap-0 lg:gap-1.5"
            onMouseLeave={scheduleClose}
            onKeyDown={(e) => {
              if (e.key === "Escape") handleHoverButton(null);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) handleHoverButton(null);
            }}
          >
            {navLinks.map((link, index) => {
              const active = isActive(link.href);
              return (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => handleHoverButton(index)}
                >
                  <Link
                    href={link.href}
                    onClick={(e) => {
                      handleNavClick(e, link.href);
                      handleHoverButton(null);
                    }}
                    onFocus={(e) => {
                      if (e.target.matches(":focus-visible")) handleHoverButton(index);
                    }}
                    aria-expanded={link.sections ? elementFocused === index : undefined}
                    className={cn(
                      "relative inline-flex items-center justify-center px-1.5 lg:px-3 xl:px-3.5 py-1.5 text-[0.8rem] lg:text-[0.85rem] font-normal transition-colors duration-200 rounded-[7px] tracking-[0.04em] whitespace-nowrap select-none no-underline",
                      onDarkHero
                        ? active
                          ? "text-white font-semibold"
                          : "text-white/75 hover:text-white"
                        : active
                          ? "text-ink font-semibold"
                          : "text-ink-soft hover:text-ink"
                    )}
                  >
                    <span className="relative z-10">{link.label}</span>

                    {/* Active Indicator bar */}
                    {active && (
                      <span
                        className={cn(
                          "absolute bottom-0 left-1.5 right-1.5 lg:left-3 lg:right-3 h-[2px] rounded-full transition-colors duration-300",
                          onDarkHero ? "bg-white/85" : "bg-accent-ink"
                        )}
                      />
                    )}

                    {/* Translucent Animated Hover Rectangle */}
                    <AnimatePresence>
                      {elementFocused === index && (
                        <motion.div
                          layout={true}
                          layoutId="focused-element"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.2 }}
                          className="-z-10 absolute inset-0 rounded-[7px] backdrop-blur-[1px] pointer-events-none"
                          style={{
                            backgroundColor: onDarkHero
                              ? "rgba(255, 255, 255, 0.14)"
                              : "color-mix(in srgb, var(--purple) 18%, transparent)",
                          }}
                        />
                      )}
                    </AnimatePresence>
                  </Link>

                  <AnimatePresence>
                    {link.sections && elementFocused === index && (
                      <NavDropdown
                        link={link}
                        pathname={pathname}
                        onSelect={() => handleHoverButton(null)}
                      />
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* ── RIGHT: Join SWE button at extreme right ── */}
          <div className="flex-1 md:flex-none lg:flex-1 flex justify-end items-center gap-2 lg:gap-3">
            <ThemeToggle onDark={onDarkHero} className="max-md:size-11" />
            <Link href="/contact" className="hidden md:inline-flex shrink-0 group">
              <Button
                type="button"
                className={cn(
                  "relative inline-flex items-center justify-center gap-1.5 px-3.5 lg:px-4 xl:px-5 py-2 rounded-full text-[0.85rem] font-normal tracking-[0.04em] border shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden",
                  onDarkHero
                    ? "bg-white/14 text-white border-white/30 hover:bg-white/24 backdrop-blur-xs"
                    : "bg-primary text-primary-foreground hover:bg-primary/90 border-transparent"
                )}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  Join SWE
                  <span className="hidden xl:inline-block transition-transform duration-300 group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              </Button>
            </Link>

            {/* Mobile hamburger button */}
            <Button
              variant="ghost"
              size="icon-sm"
              className={cn(
                "md:hidden -mr-3 h-11 w-11 transition-colors duration-300",
                onDarkHero
                  ? "text-white hover:bg-white/15"
                  : "text-ink hover:bg-surface-3"
              )}
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="size-5" />
            </Button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      <MobileDrawer
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        pathname={pathname}
        isHome={isHome}
      />
    </>
  );
}

export default Navbar;
