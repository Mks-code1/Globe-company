"use client";

import { AnimatePresence, m, type Variants } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, type RefObject } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { isActive, NAV_ITEMS } from "@/lib/nav";
import { DISTANCE, DURATION, STAGGER } from "@/lib/motion";
import { motionEase } from "@/lib/motion-ease";

type Props = {
  id: string;
  open: boolean;
  onClose: (opts?: { restoreFocus?: boolean }) => void;
  /** The trigger: part of the focus trap and ignored by the outside-click handler. */
  buttonRef: RefObject<HTMLButtonElement | null>;
};

const panelVariants: Variants = {
  hidden: { opacity: 0, y: -DISTANCE.nudge },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: motionEase.expo, staggerChildren: STAGGER.menu, delayChildren: 0 },
  },
  exit: { opacity: 0, y: -DISTANCE.nudge, transition: { duration: DURATION.fast, ease: motionEase.standard } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: -DISTANCE.nudge },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: motionEase.expo } },
};

/**
 * Solid red panel (no radius, shadow-overlay) hanging under the red menu button, flush with its inline end.
 * Desktop shows the five items of the approved mockup; Contact is added below lg, where the
 * horizontal nav is hidden and this panel is the only navigation.
 * Closes on Escape and outside click; focus is trapped between the trigger and the links.
 * Scrolling is paused by the Header (lenis.stop()) while it is open.
 */
export function MenuPanel({ id, open, onClose, buttonRef }: Props) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const button = buttonRef.current;
    if (!panel || !button) return;

    // Only visible links are tab stops (Contact is display:none from lg up).
    const links = () => Array.from(panel.querySelectorAll<HTMLElement>("a[href]")).filter((a) => a.offsetParent !== null);
    const stops = () => [button, ...links()];

    // Move focus to the first link as soon as the panel is open.
    links()[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose({ restoreFocus: true });
        return;
      }
      if (e.key !== "Tab") return;

      const list = stops();
      const index = list.indexOf(document.activeElement as HTMLElement);
      const last = list.length - 1;

      if (index === -1) {
        e.preventDefault();
        list[e.shiftKey ? last : 0].focus();
      } else if (e.shiftKey && index === 0) {
        e.preventDefault();
        list[last].focus();
      } else if (!e.shiftKey && index === last) {
        e.preventDefault();
        list[0].focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (panel.contains(target) || button.contains(target)) return;
      onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onClose, buttonRef]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={panelRef}
          id={id}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="absolute end-0 top-full z-(--z-menu) mt-[3px] w-max min-w-[calc(var(--header-btn)*2)] bg-accent py-(--menu-panel-pad) text-on-accent shadow-overlay"
        >
          <nav aria-label={t("menu")}>
            <ul className="flex flex-col text-menu-item font-medium">
              {NAV_ITEMS.map(({ key, href }) => {
                const active = isActive(href, pathname);
                return (
                  <m.li key={key} variants={itemVariants} className={cn(key === "contact" && "lg:hidden")}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => onClose()}
                      className={cn(
                        "relative flex h-(--menu-item-pitch) items-center ps-6 pe-10 transition-opacity duration-(--duration-base) ease-standard hover:opacity-80",
                        active && "font-bold",
                      )}
                    >
                      {/* Current page: a 2px white bar beside the item. */}
                      {active && (
                        <span aria-hidden="true" className="absolute start-2.5 top-1/2 h-[22px] w-0.5 -translate-y-1/2 bg-on-accent" />
                      )}
                      {t(key)}
                    </Link>
                  </m.li>
                );
              })}
            </ul>
          </nav>
        </m.div>
      )}
    </AnimatePresence>
  );
}
