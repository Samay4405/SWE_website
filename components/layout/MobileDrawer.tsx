"use client";

import Link from "next/link";
import Image from "next/image";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { navLinks } from "@/content/navigation";
import { scrollToSection } from "@/lib/scrollToSection";

interface MobileDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
  isHome: boolean;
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
      <SheetContent side="right" className="w-[300px] sm:w-[360px] p-0 overflow-y-auto">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-center justify-between">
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
          </div>
        </SheetHeader>

        <nav className="flex flex-col px-4 py-4 gap-1">
          {navLinks.map((link) => (
            <div key={link.href}>
            <Link
              href={link.href}
              onClick={() => handleNavClick(link.href)}
              className={cn(
                "flex items-center px-3 py-3 text-base font-medium rounded-md transition-colors duration-200",
                isActive(link.href)
                  ? "text-foreground bg-muted font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-accent-ink" />
              )}
            </Link>
            {link.sections && (
              <div className="ml-3 flex flex-col border-l border-line pl-3">
                {link.sections.map((section) => (
                  <Link
                    key={section.id}
                    href={`${link.href}#${section.id}`}
                    onClick={(e) => {
                      onOpenChange(false);
                      if (pathname === link.href) {
                        e.preventDefault();
                        // Wait for the drawer to close and release the scroll lock
                        setTimeout(() => scrollToSection(section.id), 300);
                      }
                    }}
                    className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                  >
                    {section.label}
                  </Link>
                ))}
              </div>
            )}
            </div>
          ))}
        </nav>

        <div className="px-6 pt-4 pb-6 mt-auto border-t border-border">
          <Link href="/contact" onClick={() => onOpenChange(false)} className="block">
            <Button className="w-full justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
              Join SWE Chapter
            </Button>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
