"use client";

import { ChalkWrite } from "@/components/ui/ChalkWrite";
import type { ReactNode } from "react";

export function Reveal({
  children,
  className,
  delay = 0,
  once = true,
  asMedia = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;

  once?: boolean;
  asMedia?: boolean;
}) {
  return (
    <ChalkWrite
      className={className}
      delay={delay}
      once={once}
      asMedia={asMedia}
    >
      {children}
    </ChalkWrite>
  );
}
