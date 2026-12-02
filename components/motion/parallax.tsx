"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { gsap, matchMedia, useGSAP } from "@/lib/gsap";
import { DISTANCE, SCROLL } from "@/lib/motion";

/**
 * Parallax: yPercent tied to the scroll position (scrub), at most +/-8%.
 *   <Parallax className="aspect-[16/9]">
 *     <Img src="..." alt="..." fill sizes="100vw" className="object-cover" />
 *   </Parallax>
 * - `className` sizes and clips the frame (it is `overflow-hidden`; give it an aspect ratio or height).
 * - Children fill an inner layer that is taller than the frame by exactly the travel distance,
 *   so the edges never show.
 * - Only runs under prefers-reduced-motion: no-preference.
 */
const P = DISTANCE.parallaxPercent / 100;
// The layer is H = 1 + 2e tall and moves +/-P*H. Its overflow e on each side must cover that: e = P / (1 - 2P).
const OVERFLOW = P / (1 - 2 * P);

export function Parallax({ children, className }: { children: ReactNode; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const frameEl = frame.current;
      const layerEl = layer.current;
      if (!frameEl || !layerEl) return;

      const mm = matchMedia(
        {
          motionOK: () => {
            gsap.fromTo(
              layerEl,
              { yPercent: -DISTANCE.parallaxPercent },
              {
                yPercent: DISTANCE.parallaxPercent,
                ease: "none",
                scrollTrigger: { trigger: frameEl, start: "top bottom", end: "bottom top", scrub: SCROLL.scrub },
              },
            );
          },
        },
        frameEl,
      );
      return () => mm.revert();
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={cn("relative overflow-hidden", className)}>
      <div
        ref={layer}
        className="absolute inset-x-0 will-change-transform"
        style={{ top: `${-OVERFLOW * 100}%`, height: `${(1 + 2 * OVERFLOW) * 100}%` }}
      >
        {children}
      </div>
    </div>
  );
}
