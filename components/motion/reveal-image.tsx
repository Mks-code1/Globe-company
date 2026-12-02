"use client";

import { useRef } from "react";
import { Img, type ImgProps } from "@/components/img";
import { cn } from "@/lib/cn";
import { gsap, markMotionRan, matchMedia, useGSAP } from "@/lib/gsap";
import { DISTANCE, DURATION, GSAP_EASE, SCROLL } from "@/lib/motion";

/**
 * RevealImage: clip-path inset wipe (1.1 s) while the inner image scales 1.15 -> 1.
 *   <RevealImage src="/images/..." alt="Real description" fill sizes="50vw" className="aspect-[4/3]" />
 * - Built on <Img> (next/image): same props, alt is required.
 * - `className` goes on the clipping wrapper (give it an aspect ratio or height when using `fill`).
 * - Plays once when the image enters (top 85%). Under reduced motion it is simply visible.
 */
type Props = ImgProps & { wrapperClassName?: string };

export function RevealImage({ className, wrapperClassName, ...imgProps }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const img = el.querySelector("img");

      const mm = matchMedia(
        {
          motionOK: () => {
            const tl = gsap.timeline({
              scrollTrigger: { trigger: el, start: SCROLL.enter, once: true },
              defaults: { duration: DURATION.image, ease: GSAP_EASE.inOut },
            });
            tl.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0);
            if (img) tl.fromTo(img, { scale: DISTANCE.imageScaleFrom }, { scale: 1 }, 0);
            gsap.set(el, { opacity: 1 });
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
    <div ref={ref} data-reveal className={cn("relative overflow-hidden", wrapperClassName)}>
      <Img className={className} {...imgProps} />
    </div>
  );
}
