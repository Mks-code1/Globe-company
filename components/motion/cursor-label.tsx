"use client";

import { useTranslations } from "next-intl";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { gsap, matchMedia, useGSAP } from "@/lib/gsap";
import { DURATION, GSAP_EASE, MQ } from "@/lib/motion";

/**
 * CursorLabel: a "View" label that follows the pointer over its children (project images).
 *   <CursorLabel><a href="/projects/x"><Img .../></a></CursorLabel>
 * - Fine, hovering pointers only (MQ.fine). On touch nothing is rendered visibly.
 * - Purely decorative: aria-hidden, never receives pointer events. The wrapped link/button must
 *   carry its own accessible name.
 * - Under reduced motion the label still appears but jumps with the pointer instead of easing.
 */
export function CursorLabel({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  const t = useTranslations("cta");
  const area = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const areaEl = area.current;
      const tagEl = tag.current;
      if (!areaEl || !tagEl) return;

      const mm = matchMedia(
        {
          fine: () => {
            const reduced = window.matchMedia(MQ.reduced).matches;
            const duration = reduced ? 0 : DURATION.base;

            gsap.set(tagEl, { xPercent: -50, yPercent: -50, opacity: 0 });
            const xTo = gsap.quickTo(tagEl, "x", { duration, ease: GSAP_EASE.standard });
            const yTo = gsap.quickTo(tagEl, "y", { duration, ease: GSAP_EASE.standard });

            const place = (e: PointerEvent, immediate: boolean) => {
              const r = areaEl.getBoundingClientRect();
              const x = e.clientX - r.left;
              const y = e.clientY - r.top;
              if (immediate) gsap.set(tagEl, { x, y });
              else {
                xTo(x);
                yTo(y);
              }
            };

            const onEnter = (e: PointerEvent) => {
              place(e, true);
              gsap.to(tagEl, { opacity: 1, duration: reduced ? 0 : DURATION.fast, ease: GSAP_EASE.standard });
            };
            const onMove = (e: PointerEvent) => place(e, false);
            const onLeave = () => {
              gsap.to(tagEl, { opacity: 0, duration: reduced ? 0 : DURATION.fast, ease: GSAP_EASE.standard });
            };

            areaEl.addEventListener("pointerenter", onEnter);
            areaEl.addEventListener("pointermove", onMove);
            areaEl.addEventListener("pointerleave", onLeave);
            return () => {
              areaEl.removeEventListener("pointerenter", onEnter);
              areaEl.removeEventListener("pointermove", onMove);
              areaEl.removeEventListener("pointerleave", onLeave);
            };
          },
        },
        areaEl,
      );
      return () => mm.revert();
    },
    { scope: area },
  );

  return (
    <div ref={area} className={cn("relative", className)}>
      {children}
      <span
        ref={tag}
        aria-hidden="true"
        className="pointer-events-none absolute start-0 top-0 z-10 hidden bg-accent px-4 py-2 text-small font-semibold text-on-accent opacity-0 [@media(hover:hover)_and_(pointer:fine)]:block"
      >
        {label ?? t("view")}
      </span>
    </div>
  );
}
