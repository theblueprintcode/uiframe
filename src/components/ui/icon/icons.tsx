import * as React from "react";
import { Icon } from "./icon";
import { hasIcon } from "./registry";
import type { IconName, IconProps } from "./types";

/**
 * Convert PascalCase (e.g. "ChevronDown", "BlueprintLogo") or camelCase
 * to kebab-case ("chevron-down", "blueprint-logo").
 */
function toKebabCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

/**
 * Cache for dynamically created icon components to prevent unnecessary re-creations.
 */
const componentCache = new Map<
  string,
  React.ForwardRefExoticComponent<IconProps & React.RefAttributes<SVGSVGElement>>
>();

/**
 * Create a specialized icon component mapped to a specific semantic name.
 */
function createNamedIcon(name: string) {
  const Component = React.forwardRef<SVGSVGElement, IconProps>(function NamedIcon(
    props,
    ref,
  ) {
    return <Icon ref={ref} name={name as IconName} {...props} />;
  });
  Component.displayName = `Icons.${name}`;
  return Component;
}

export type IconComponent = React.ForwardRefExoticComponent<
  IconProps & React.RefAttributes<SVGSVGElement>
>;

export interface IconsCatalog {
  // AI & Intelligence
  Sparkles: IconComponent;
  Ai: IconComponent;
  Bot: IconComponent;
  User: IconComponent;
  Users: IconComponent;
  Brain: IconComponent;
  Message: IconComponent;
  MessageSquare: IconComponent;
  MessageAdd: IconComponent;
  Send: IconComponent;
  ThumbUp: IconComponent;
  ThumbDown: IconComponent;
  BookOpen: IconComponent;
  Database: IconComponent;

  // Core UI & Actions
  Search: IconComponent;
  Settings: IconComponent;
  SettingsSliders: IconComponent;
  Upload: IconComponent;
  CloudUpload: IconComponent;
  Download: IconComponent;
  Folder: IconComponent;
  FolderOpen: IconComponent;
  FolderPlus: IconComponent;
  FolderAdd: IconComponent;
  File: IconComponent;
  FileAlt: IconComponent;
  FileText: IconComponent;
  FileAdd: IconComponent;
  FilePlus: IconComponent;
  FileCode: IconComponent;
  Note: IconComponent;
  Shield: IconComponent;
  ShieldCheck: IconComponent;
  Lock: IconComponent;
  Unlock: IconComponent;
  Trash: IconComponent;
  Delete: IconComponent;
  Edit: IconComponent;
  Pencil: IconComponent;
  Copy: IconComponent;
  Share: IconComponent;
  ExternalLink: IconComponent;
  MoreVertical: IconComponent;
  MoreHorizontal: IconComponent;
  Menu: IconComponent;
  Sidebar: IconComponent;
  SidebarLeft: IconComponent;
  SidebarRight: IconComponent;
  Close: IconComponent;
  Cancel: IconComponent;
  X: IconComponent;
  Plus: IconComponent;
  Minus: IconComponent;
  Filter: IconComponent;
  Pin: IconComponent;
  Star: IconComponent;
  Zap: IconComponent;
  Flash: IconComponent;
  Key: IconComponent;
  Maximize: IconComponent;
  Minimize: IconComponent;

  // Feedback & Status
  Check: IconComponent;
  Tick: IconComponent;
  CheckCircle: IconComponent;
  Alert: IconComponent;
  AlertCircle: IconComponent;
  AlertTriangle: IconComponent;
  Info: IconComponent;
  Help: IconComponent;
  Refresh: IconComponent;
  RotateCw: IconComponent;
  RotateCcw: IconComponent;
  Loading: IconComponent;
  Spinner: IconComponent;

  // Navigation & Direction
  ChevronDown: IconComponent;
  ChevronUp: IconComponent;
  ChevronLeft: IconComponent;
  ChevronRight: IconComponent;
  ChevronsLeft: IconComponent;
  ChevronsRight: IconComponent;
  ArrowUp: IconComponent;
  ArrowDown: IconComponent;
  ArrowLeft: IconComponent;
  ArrowRight: IconComponent;
  ArrowUpRight: IconComponent;
  ArrowUpDown: IconComponent;

  // Data & Media
  Code: IconComponent;
  SourceCode: IconComponent;
  Terminal: IconComponent;
  Layers: IconComponent;
  Grid: IconComponent;
  Calendar: IconComponent;
  Clock: IconComponent;
  Tag: IconComponent;
  Hash: IconComponent;
  Link: IconComponent;
  Play: IconComponent;
  Pause: IconComponent;
  Stop: IconComponent;
  HardDrive: IconComponent;

  // The Blueprint Code Brand Icons
  BlueprintLogo: IconComponent;
  BlueprintMark: IconComponent;
  BlueprintGrid: IconComponent;

  // Generic custom SVG renderer with design system normalization
  CustomSvg: IconComponent;

  // Dynamic access for any custom registered icon
  [key: string]: IconComponent;
}

/**
 * CustomSvg component for ad-hoc SVG rendering with design system normalization.
 */
const CustomSvg = React.forwardRef<SVGSVGElement, IconProps>(function CustomSvg(
  props,
  ref,
) {
  return <Icon ref={ref} {...props} />;
});
CustomSvg.displayName = "Icons.CustomSvg";

/**
 * Universal `Icons` catalog providing clean dot-notation JSX access (e.g. `<Icons.Sparkles className="size-4" />`).
 *
 * Supported features:
 * - Full IDE autocomplete & TypeScript type safety.
 * - Auto-resolves PascalCase ("Sparkles", "ArrowUpRight") to kebab-case ("sparkles", "arrow-up-right").
 * - Works with dynamically registered icons via `registerIcon()`.
 * - Cached component instances for optimal rendering performance.
 */
export const Icons: IconsCatalog = new Proxy(
  { CustomSvg } as unknown as IconsCatalog,
  {
    get(target, prop: string) {
      if (prop === "CustomSvg") {
        return CustomSvg;
      }

      if (typeof prop !== "string") {
        return Reflect.get(target, prop);
      }

      if (componentCache.has(prop)) {
        return componentCache.get(prop);
      }

      const kebab = toKebabCase(prop);
      // Check if kebab or lowercase or exact prop exists
      const targetName = hasIcon(kebab)
        ? kebab
        : hasIcon(prop.toLowerCase())
          ? prop.toLowerCase()
          : kebab;

      const Component = createNamedIcon(targetName);
      componentCache.set(prop, Component);
      return Component;
    },
  },
);
