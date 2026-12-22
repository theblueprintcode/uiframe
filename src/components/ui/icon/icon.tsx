import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "@/lib/utils";
import { getIconDefinition } from "./registry";
import type { CustomSvgDefinition, IconDefinition, IconProps } from "./types";

/**
 * Type guard for Hugeicon definitions (`IconSvgElement` is an array of SVG element tuples).
 */
function isHugeicon(def: unknown): def is import("@hugeicons/react").IconSvgElement {
  return Array.isArray(def);
}

/**
 * Type guard for React component icons (e.g. Lucide icons or custom React SVG components).
 */
function isReactComponent(
  def: unknown,
): def is React.ComponentType<any> {
  return (
    typeof def === "function" ||
    (typeof def === "object" && def !== null && "$$typeof" in def)
  );
}

/**
 * Type guard for custom SVG definitions.
 */
function isCustomSvgDefinition(def: unknown): def is CustomSvgDefinition {
  return (
    typeof def === "object" &&
    def !== null &&
    ("path" in def || "paths" in def || "content" in def || "viewBox" in def)
  );
}

/**
 * Universal Icon Component for The Blueprint Code design system.
 *
 * Supports:
 * - Semantic icon lookup by name: `<Icon name="sparkles" className="size-4" />`
 * - Direct icon definitions (Hugeicons, Lucide, SimpleIcons): `<Icon icon={AiSparklesIcon} />`
 * - Custom SVG paths & definitions: `<Icon svg={<path d="..." />} />`
 * - Custom Blueprint SVG brand marks: `<Icon name="blueprint-logo" className="size-5" />`
 * - Tailored strokeWidth, size normalization, and full Tailwind CSS support.
 */
export const Icon = React.forwardRef<SVGSVGElement, IconProps>(function Icon(
  {
    name,
    icon: directIcon,
    svg,
    size = 18,
    strokeWidth = 1.5,
    viewBox = "0 0 24 24",
    title,
    className,
    children,
    ...props
  },
  ref,
) {
  const numStrokeWidth =
    typeof strokeWidth === "number" ? strokeWidth : Number(strokeWidth) || 1.5;

  // 1. Direct inline SVG or children
  if (svg || children) {
    return (
      <svg
        ref={ref}
        viewBox={viewBox}
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={numStrokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("shrink-0", className)}
        aria-hidden={!title}
        role={title ? "img" : undefined}
        {...props}
      >
        {title && <title>{title}</title>}
        {svg || children}
      </svg>
    );
  }

  // 2. Resolve definition from direct prop or semantic name registry
  const definition: IconDefinition | undefined =
    directIcon ?? (name ? getIconDefinition(name) : undefined);

  if (!definition) {
    if (process.env.NODE_ENV !== "production" && name) {
      console.warn(
        `[TheBlueprintCode Icon] Icon "${name}" was not found in the icon registry. Register it with registerIcon("${name}", definition) or check for spelling.`,
      );
    }

    // Graceful fallback SVG box with subtle dashed border and dot
    return (
      <svg
        ref={ref}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={numStrokeWidth}
        className={cn("shrink-0 opacity-40", className)}
        aria-hidden="true"
        {...props}
      >
        <rect x="3" y="3" width="18" height="18" rx="3" strokeDasharray="2 2" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      </svg>
    );
  }

  // 3. Render Hugeicon (array of tuples)
  if (isHugeicon(definition)) {
    return (
      <HugeiconsIcon
        ref={ref}
        icon={definition}
        size={size}
        strokeWidth={numStrokeWidth}
        className={cn("shrink-0", className)}
        aria-hidden={!title}
        role={title ? "img" : undefined}
        {...(props as any)}
      />
    );
  }

  // 4. Render React Component (e.g. Lucide icon)
  if (isReactComponent(definition)) {
    const Component = definition;
    return (
      <Component
        ref={ref}
        size={size}
        strokeWidth={numStrokeWidth}
        className={cn("shrink-0", className)}
        aria-hidden={!title}
        role={title ? "img" : undefined}
        {...props}
      >
        {title && <title>{title}</title>}
      </Component>
    );
  }

  // 5. Render Custom SVG Definition or SimpleIcon path
  if (isCustomSvgDefinition(definition) || ("path" in definition && typeof definition.path === "string")) {
    const customDef = definition as CustomSvgDefinition & { path?: string; title?: string };
    const customViewBox = customDef.viewBox || viewBox || "0 0 24 24";
    const customTitle = title || customDef.title;

    return (
      <svg
        ref={ref}
        viewBox={customViewBox}
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={customDef.defaultStrokeWidth ?? numStrokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("shrink-0", className)}
        aria-hidden={!customTitle}
        role={customTitle ? "img" : undefined}
        {...props}
      >
        {customTitle && <title>{customTitle}</title>}
        {customDef.path && (
          <path
            d={customDef.path}
            fillRule={customDef.fillRule}
            clipRule={customDef.clipRule}
          />
        )}
        {customDef.paths?.map((p, index) => (
          <path key={index} d={p} />
        ))}
        {customDef.content}
      </svg>
    );
  }

  return null;
});

Icon.displayName = "Icon";

/**
 * Alias for The Blueprint Code Icon component.
 */
export const BpcIcon = Icon;
export default Icon;

