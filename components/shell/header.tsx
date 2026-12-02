"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Img } from "@/components/img";
import { useSmoothScroll } from "@/components/providers/smooth-scroll";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import site from "@/content/site.json";
import { DesktopNav } from "./desktop-nav";
import { LangSwitcher } from "./lang-switcher";
import { MenuButton } from "./menu-button";
import { MenuPanel } from "./menu-panel";

/**
 * Global header (approved mockup).
 * - Logo at the inline start (never mirrored), horizontal nav (lg+), a divider, EN | AR,
 *   and the red square menu button with its dropdown panel.
 * - Transparent over the hero. Mark the hero element with `data-hero`: once it has scrolled past the
 *   header, the header gets the `bg` background and a 1px `line` border and the logo shrinks.
 *   Pages without a `data-hero` element always use the solid, compact header.
 * - Hides when scrolling down, shows when scrolling up (transform only). It never hides while the
 *   menu is open or while focus is inside it.
 */
export function Header() {
  const pathname = usePathname();
  const { stop, start } = useSmoothScroll();

  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(true);
  const [hidden, setHidden] = useState(false);

  const close = useCallback((opts?: { restoreFocus?: boolean }) => {
    setOpen(false);
    if (opts?.restoreFocus) buttonRef.current?.focus();
  }, []);

  // Pause smooth scrolling while the menu is open; always resume on close/unmount.
  useEffect(() => {
    if (!open) return;
    stop();
    return () => start();
  }, [open, stop, start]);

  // Route change: close the menu and show the header again (state reset during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setHidden(false);
  }

  // Solid-after-hero and hide/show on scroll direction.
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const header = headerRef.current;
      if (!header) return;

      const y = window.scrollY;
      const height = header.offsetHeight;
      const hero = document.querySelector("[data-hero]");

      setSolid(hero ? hero.getBoundingClientRect().bottom <= height : true);

      if (y <= height) setHidden(false);
      else if (y > last) setHidden(true);
      else if (y < last) setHidden(false);
      last = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const visible = !hidden || open;
  const compact = solid;

  return (
    <header
      ref={headerRef}
      onFocusCapture={() => setHidden(false)}
      className={cn(
        "fixed inset-x-0 top-0 z-(--z-header) border-b transition-[transform,background-color,border-color] duration-(--duration-slow) ease-expo",
        compact ? "border-line bg-bg" : "border-transparent bg-transparent",
        visible ? "translate-y-0" : "-translate-y-full",
      )}
    >
      <div
        className={cn(
          "flex items-start justify-between gap-6 ps-(--gutter-wide) pe-(--gutter-end)",
          compact ? "py-2" : "pt-[1.5vw] pb-4",
        )}
      >
        {/* Logo: the official file, as supplied. Not mirrored in RTL. */}
        <Link
          href="/"
          className={cn("block shrink-0", compact ? "w-[clamp(4.5rem,6vw,6.5rem)]" : "-mt-[0.42vw] w-[clamp(7rem,11.2vw,13rem)]")}
        >
          <Img src="/images/logo.png" alt={site.name} width={1280} height={865} priority sizes="13rem" className="h-auto w-full" />
        </Link>

        <div className="flex h-(--header-btn) flex-1 items-center justify-end">
          <div className="flex flex-1 justify-center ps-[clamp(0rem,7vw,8rem)]">
            <DesktopNav />
          </div>
          <span aria-hidden="true" className="me-[clamp(1rem,2.5vw,3rem)] hidden h-11 w-px bg-line-strong lg:block" />
          <div className="me-[clamp(1rem,2.9vw,3rem)]">
            <LangSwitcher />
          </div>
          <div className="relative">
            <MenuButton ref={buttonRef} open={open} onClick={() => setOpen((v) => !v)} controlsId={panelId} />
            <MenuPanel id={panelId} open={open} onClose={close} buttonRef={buttonRef} />
          </div>
        </div>
      </div>
    </header>
  );
}
