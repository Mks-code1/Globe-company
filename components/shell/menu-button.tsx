"use client";

import { m, type TargetAndTransition } from "motion/react";
import { useTranslations } from "next-intl";
import { forwardRef } from "react";
import { DURATION } from "@/lib/motion";
import { motionEase } from "@/lib/motion-ease";

/**
 * Menu trigger: a red square (MEASURED ~76px) with three white hairlines (~27px wide, 9px pitch).
 * The lines morph into a close icon when open, and the middle one shortens on hover.
 * No visible label, so the accessible name comes from aria-label. Only transform/opacity animate.
 */
const PITCH = 9; // px between line centres: the outer lines travel this far to cross at the middle
const transition = { duration: DURATION.base, ease: motionEase.expo };
const line = "block h-px w-[1.6875rem] origin-center bg-on-accent";

function Line({ animate, className }: { animate: TargetAndTransition; className?: string }) {
  return <m.span className={`${line} ${className ?? ""}`} animate={animate} transition={transition} />;
}

type Props = {
  open: boolean;
  onClick: () => void;
  controlsId: string;
};

export const MenuButton = forwardRef<HTMLButtonElement, Props>(function MenuButton(
  { open, onClick, controlsId },
  ref,
) {
  const t = useTranslations("nav");

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls={controlsId}
      aria-haspopup="true"
      aria-label={open ? t("closeMenu") : t("openMenu")}
      className="group flex size-(--header-btn) items-center justify-center bg-accent text-on-accent transition-colors duration-(--duration-base) ease-standard hover:bg-accent-active"
    >
      <span aria-hidden="true" className="flex flex-col items-center gap-2">
        <Line animate={open ? { y: PITCH, rotate: 45 } : { y: 0, rotate: 0 }} />
        <m.span
          className={`${line} transition-transform duration-(--duration-base) ease-expo group-hover:scale-x-60`}
          animate={{ opacity: open ? 0 : 1 }}
          transition={transition}
        />
        <Line animate={open ? { y: -PITCH, rotate: -45 } : { y: 0, rotate: 0 }} />
      </span>
    </button>
  );
});
