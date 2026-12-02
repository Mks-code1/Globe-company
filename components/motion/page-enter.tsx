"use client";

import { useRef, type ReactNode } from "react";
import { gsap, markMotionRan, matchMedia, useGSAP } from "@/lib/gsap";
import { DISTANCE, DURATION, GSAP_EASE } from "@/lib/motion";

/**
 * PageEnter: fade + 16 px rise on route enter (0.6 s). No exit animation.
 * It is mounted once, in app/[locale]/template.tsx, which re-mounts on every navigation.
 * Server HTML is fully visible; the wrapper is only hidden (tokens.css, html[data-motion="ok"])
 * until the animation starts, and never under reduced motion.
 */
export function PageEnter({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = matchMedia(
        {
          motionOK: () => {
            gsap.fromTo(
              el,
              { opacity: 0, y: DISTANCE.pageEnter },
              { opacity: 1, y: 0, duration: DURATION.page, ease: GSAP_EASE.expo, clearProps: "transform" },
            );
            markMotionRan();
          },
        },
        el,
      );
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} data-reveal>
      {children}
    </div>
  );
}
