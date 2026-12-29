"use client";

import { useId, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, XIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { navLinks } from "@/content/navigation";
import type { NavLink } from "@/content/types";
import { scrollToSection } from "@/lib/scrollToSection";

interface MobileDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
  isHome: boolean;
}

/** One page in the menu. Its sections stay folded away until the arrow is tapped. */
function DrawerItem({
  link,
  active,
  onNavigate,
  onSection,
}: {
  link: NavLink;
  active: boolean;
  onNavigate: () => void;
  onSection: (id: string, e: React.MouseEvent) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();

  return (
    <li>
      <div
        className={cn(
          "flex items-center rounded-xl transition-colors duration-200",
          active ? "bg-surface-3 text-ink" : "text-ink-soft"
        )}
      >
        <Link
          href={link.href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex min-h-12 flex-1 items-center rounded-xl px-4 text-base",
            active ? "font-semibold" : "font-medium"
          )}
        >
          {link.label}
        </Link>
        {link.sections && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls={panelId}
            aria-label={`${expanded ? "Hide" : "Show"} ${link.label} sections`}
            className="flex size-12 shrink-0 items-center justify-center rounded-xl text-accent-ink"
          >
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-5 transition-transform duration-200 ease-out motion-reduce:transition-none",
                expanded && "rotate-180"
              )}
            />
          </button>
        )}
      </div>

      {link.sections && (
        <div
          id={panelId}
          inert={!expanded}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
            expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          )}
        >
          <ul className="min-h-0 overflow-hidden">
            {link.sections.map((section) => (
              <li key={section.id} className="ml-5 border-l border-line pl-3">
                <Link
                  href={`${link.href}#${section.id}`}
                  onClick={(e) => onSection(section.id, e)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-[0.95rem] text-ink-soft"
                >
                  {section.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

export function MobileDrawer({
  open,
  onOpenChange,
  pathname,
  isHome,
}: MobileDrawerProps) {
  const handleNavClick = (href: string) => {
    onOpenChange(false);
    if (href === "/" && isHome) {
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 300);
      return;
    }
  };

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="gap-0 bg-page p-0 data-[side=right]:w-[min(20rem,86vw)]"
      >
        <SheetHeader className="shrink-0 flex-row items-center justify-between border-b border-line py-2.5 pl-6 pr-3">
          <SheetTitle
            className="text-lg font-bold flex items-center gap-2"
            style={{
              fontFamily: "var(--font-display), system-ui, sans-serif",
            }}
          >
            <Image
              src="/images/hero/swe-gear-logo.png"
              alt="Society of Women Engineers Logo"
              width={80}
              height={34}
              className="h-6 w-auto inline-block opacity-85 dark:brightness-0 dark:invert dark:opacity-90"
            />
            <span className="text-muted-foreground font-normal text-xs uppercase tracking-wider border-l pl-2">
              MIT-WPU
            </span>
          </SheetTitle>
          <SheetClose
            aria-label="Close menu"
            className="flex size-11 items-center justify-center rounded-full text-ink"
          >
            <XIcon aria-hidden="true" className="size-5" />
          </SheetClose>
        </SheetHeader>

        <nav
          aria-label="Mobile"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <DrawerItem
                key={link.href}
                link={link}
                active={isActive(link.href)}
                onNavigate={() => handleNavClick(link.href)}
                onSection={(id, e) => {
                  onOpenChange(false);
                  if (pathname === link.href) {
                    e.preventDefault();
                    // Wait for the drawer to close and release the scroll lock
                    setTimeout(() => scrollToSection(id), 300);
                  }
                }}
              />
            ))}
          </ul>
        </nav>

        {/* Pinned below the list, so it stays in view however many sections are open */}
        <div className="shrink-0 border-t border-line px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Link href="/contact" onClick={() => onOpenChange(false)} className="block">
            <Button className="h-12 w-full justify-center rounded-full bg-primary text-base text-primary-foreground hover:bg-primary/90">
              Join SWE Chapter
            </Button>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
