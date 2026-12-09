"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "cn";
import { THEME_STORAGE_KEY, applyTheme, getAppliedTheme, type Theme } from "@/lib/theme";

/* The <html> class is the source of truth (set before paint by the head script),
   so the toggle subscribes to it rather than keeping its own copy of the theme. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

interface ThemeToggleProps {
  /** White-on-glass styling for when the navbar sits over the hero's night sky */
  onDark?: boolean;
  className?: string;
}

export function ThemeToggle({ onDark = false, className }: ThemeToggleProps) {
  const theme = useSyncExternalStore<Theme>(subscribe, getAppliedTheme, () => "light");
  const isDark = theme === "dark";

  // Follow the device setting live until the visitor picks a theme themselves
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {
        /* storage unavailable: still follow the device */
      }
      applyTheme(e.matches ? "dark" : "light");
    };
    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = isDark ? "light" : "dark";
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* private mode: the choice just won't persist */
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition || reduceMotion) {
      applyTheme(next);
      return;
    }

    // Circular reveal: the new theme spreads out from the button
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = doc.startViewTransition(() => applyTheme(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 560,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Light mode" : "Dark mode"}
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border transition-[background-color,border-color,color,box-shadow] duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2",
        onDark
          ? "border-white/30 bg-white/12 text-white backdrop-blur-xs hover:bg-white/22 focus-visible:outline-white"
          : "border-line bg-surface-2/70 text-ink-soft hover:text-ink hover:border-line-strong hover:shadow-[0_0_18px_-4px_rgb(167_139_250/0.45)] focus-visible:outline-accent-ink",
        className,
      )}
    >
      {/* Both icons stay mounted and cross-rotate, so the swap reads as one motion */}
      <Sun
        aria-hidden="true"
        className={cn(
          "absolute size-[17px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0",
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          "absolute size-[16px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100",
        )}
      />
    </button>
  );
}
