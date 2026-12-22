import * as React from "react";
import { HugeiconsIcon, type HugeiconsProps, type IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/utils";

export interface HugeiconProps extends Omit<HugeiconsProps, "icon" | "strokeWidth"> {
  icon: IconSvgElement;
  className?: string;
  size?: number | string;
  strokeWidth?: number | string;
}

/**
 * Reusable Hugeicon component matching The Blueprint Code design system.
 * Supports Tailwind size classes (e.g., `size-4`, `size-5`), custom strokeWidth, and colors.
 */
export function Hugeicon({
  icon,
  className,
  size = 18,
  strokeWidth = 1.5,
  ...props
}: HugeiconProps) {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      strokeWidth={typeof strokeWidth === "number" ? strokeWidth : Number(strokeWidth) || 1.5}
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}

export { HugeiconsIcon };
export type { IconSvgElement };
