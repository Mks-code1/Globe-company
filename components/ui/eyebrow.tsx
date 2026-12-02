import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Eyebrow: a short red rule followed by uppercase, widely tracked text (approved mockup).
 *   <Eyebrow>Our Services</Eyebrow>
 *   <Eyebrow ruleClassName="w-11" gapClassName="gap-9">Building a Stronger Tomorrow</Eyebrow>
 * Arabic: no uppercase and no tracking (tokens.css `:lang(ar)` handles both), the rule stays.
 * Server component: no JavaScript.
 */
type Props = {
  children: ReactNode;
  className?: string;
  /** Width of the rule (default 55px as in the services strip; the hero uses a shorter one). */
  ruleClassName?: string;
  gapClassName?: string;
};

export function Eyebrow({ children, className, ruleClassName = "w-14", gapClassName = "gap-5" }: Props) {
  return (
    <p className={cn("eyebrow flex items-center text-eyebrow font-semibold uppercase text-fg", gapClassName, className)}>
      <span aria-hidden="true" className={cn("h-px shrink-0 bg-accent", ruleClassName)} />
      <span>{children}</span>
    </p>
  );
}
