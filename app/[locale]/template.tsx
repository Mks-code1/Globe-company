import type { ReactNode } from "react";
import { PageEnter } from "@/components/motion/page-enter";

// A template re-mounts on every navigation, so PageEnter replays on each route change.
export default function Template({ children }: { children: ReactNode }) {
  return <PageEnter>{children}</PageEnter>;
}
