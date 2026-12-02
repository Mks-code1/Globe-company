import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge must know our custom font-size tokens (tokens.css `--text-*`); otherwise it reads
 * `text-hero` / `text-ui` ... as colours and drops them whenever a real colour (`text-fg`) follows.
 */
const FONT_SIZES = [
  "display", "hero", "h2", "h3", "h4", "title", "lead", "body", "small", "eyebrow", "ui", "menu-item", "nav-item", "nav-label",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: FONT_SIZES }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
