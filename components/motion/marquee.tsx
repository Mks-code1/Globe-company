import type { CSSProperties, ReactNode } from "react";
import { Children } from "react";
import { cn } from "@/lib/cn";
import { INTERACTION } from "@/lib/motion";

/**
 * Marquee: CSS transform loop (styles in app/globals.css).
 *   <Marquee><span>Steel</span><span>Concrete</span><span>Cladding</span></Marquee>
 *   <Marquee durationSeconds={60}>...</Marquee>
 * - Pauses on hover and while focus is inside.
 * - The direction flips in RTL (CSS, via [dir="rtl"]).
 * - Under reduced motion it becomes a static wrapped grid with a single copy of the items.
 * - The duplicate copy needed for the seamless loop is aria-hidden.
 * Server component: no JavaScript is needed.
 */
type Props = {
  children: ReactNode;
  className?: string;
  /** Seconds for one full loop. Defaults to INTERACTION.marqueeSeconds. */
  durationSeconds?: number;
};

export function Marquee({ children, className, durationSeconds = INTERACTION.marqueeSeconds }: Props) {
  const items = Children.toArray(children);
  const style = { "--marquee-duration": `${durationSeconds}s` } as CSSProperties;

  return (
    <div className={cn("marquee", className)} style={style}>
      <div className="marquee-group">{items}</div>
      <div className="marquee-group" aria-hidden="true">
        {items}
      </div>
    </div>
  );
}
