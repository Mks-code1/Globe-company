"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { gsap, matchMediaAll, useGSAP } from "@/lib/gsap";
import { DURATION, GSAP_EASE, INTERACTION } from "@/lib/motion";

/**
 * MagneticButton: a subtle pull toward the pointer. Wrap any button or link:
 *   <MagneticButton><Button href="/contact">Contact Us</Button></MagneticButton>
 * - Only active with a fine, hovering pointer AND no reduced-motion preference
 *   (MQ.fine + MQ.motionOK). On touch it renders its children untouched.
 * - Moves the wrapper with transform only; strength comes from INTERACTION.magneticStrength.
 */
export function MagneticButton({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = matchMediaAll(
        ["fine", "motionOK"],
        () => {
          const xTo = gsap.quickTo(el, "x", { duration: DURATION.slow, ease: GSAP_EASE.expo });
          const yTo = gsap.quickTo(el, "y", { duration: DURATION.slow, ease: GSAP_EASE.expo });

          const onMove = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            xTo((e.clientX - (r.left + r.width / 2)) * INTERACTION.magneticStrength);
            yTo((e.clientY - (r.top + r.height / 2)) * INTERACTION.magneticStrength);
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };

          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerleave", onLeave);
          return () => {
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", onLeave);
          };
        },
        el,
      );
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={cn("inline-block will-change-transform", className)}>
      {children}
    </span>
  );
}
