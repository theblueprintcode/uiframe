import type * as React from "react";
import type { IconSvgElement } from "@hugeicons/react";

/**
 * Custom SVG definition structure.
 * Allows passing raw paths, viewBox, or arbitrary SVG children.
 */
export interface CustomSvgDefinition {
  viewBox?: string;
  path?: string;
  paths?: string[];
  content?: React.ReactNode;
  defaultStrokeWidth?: number;
  fillRule?: "nonzero" | "evenodd" | "inherit";
  clipRule?: "nonzero" | "evenodd" | "inherit";
}

/**
 * Universal Icon Definition:
 * - Hugeicon definition (`IconSvgElement` array of tuples)
 * - Lucide or React SVG Component (`React.ComponentType<any>`)
 * - SimpleIcon object (`{ title?: string; path: string; viewBox?: string }`)
 * - Custom SVG definition (`CustomSvgDefinition`)
 */
export type IconDefinition =
  | IconSvgElement
  | React.ComponentType<React.SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string }>
  | { title?: string; path: string; viewBox?: string }
  | CustomSvgDefinition;

/**
 * Standard semantic icon names across The Blueprint Code application.
 * Provides rich autocomplete in IDEs while remaining open to custom registered names.
 */
export type KnownIconName =
  // AI & Intelligence
  | "sparkles"
  | "ai"
  | "bot"
  | "user"
  | "users"
  | "brain"
  | "message"
  | "message-square"
  | "message-add"
  | "send"
  | "thumb-up"
  | "thumb-down"
  | "book-open"
  | "database"
  // Core UI & Actions
  | "search"
  | "settings"
  | "settings-sliders"
  | "upload"
  | "cloud-upload"
  | "download"
  | "folder"
  | "folder-open"
  | "folder-plus"
  | "folder-add"
  | "file"
  | "file-alt"
  | "file-text"
  | "file-code"
  | "file-add"
  | "note"
  | "shield"
  | "shield-check"
  | "lock"
  | "unlock"
  | "trash"
  | "delete"
  | "edit"
  | "pencil"
  | "copy"
  | "share"
  | "external-link"
  | "more-vertical"
  | "more-horizontal"
  | "menu"
  | "sidebar"
  | "sidebar-left"
  | "sidebar-right"
  | "close"
  | "cancel"
  | "x"
  | "plus"
  | "minus"
  | "filter"
  | "pin"
  | "star"
  | "zap"
  | "flash"
  | "key"
  | "maximize"
  | "minimize"
  // Feedback & Status
  | "check"
  | "tick"
  | "check-circle"
  | "alert"
  | "alert-circle"
  | "alert-triangle"
  | "info"
  | "help"
  | "refresh"
  | "rotate-cw"
  | "rotate-ccw"
  | "loading"
  | "spinner"
  // Navigation & Direction
  | "chevron-down"
  | "chevron-up"
  | "chevron-left"
  | "chevron-right"
  | "chevrons-left"
  | "chevrons-right"
  | "arrow-up"
  | "arrow-down"
  | "arrow-left"
  | "arrow-right"
  | "arrow-up-right"
  | "arrow-down-right"
  | "arrow-up-down"
  // Data & Media
  | "code"
  | "source-code"
  | "terminal"
  | "layers"
  | "grid"
  | "calendar"
  | "clock"
  | "tag"
  | "hash"
  | "link"
  | "play"
  | "pause"
  | "stop"
  | "hard-drive"
  // The Blueprint Code Brand & Custom SVGs
  | "blueprint-logo"
  | "blueprint-mark"
  | "blueprint-grid";

/**
 * Icon name type: autocompletes all known semantic names, but also accepts any custom registered string.
 */
export type IconName = KnownIconName | (string & {});

/**
 * Universal props accepted by the `<Icon />` / `<BpcIcon />` component.
 */
export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, "ref"> {
  /**
   * Semantic name of the icon in the central registry (e.g., "sparkles", "bot", "search", "upload").
   */
  name?: IconName;
  /**
   * Direct icon definition (Hugeicon tuple, Lucide component, SimpleIcon, or Custom SVG).
   * Overrides `name` if both are provided.
   */
  icon?: IconDefinition;
  /**
   * Custom inline SVG node or path elements (e.g. `<path d="..." />`).
   */
  svg?: React.ReactNode;
  /**
   * Normalized icon size in pixels or CSS string (e.g. 16, 20, "1.25rem").
   * Defaults to 18px. Can be overridden via Tailwind classes like `size-4`, `size-5`.
   */
  size?: number | string;
  /**
   * Normalized stroke width. Defaults to 1.5.
   */
  strokeWidth?: number | string;
  /**
   * SVG viewBox. Defaults to "0 0 24 24".
   */
  viewBox?: string;
  /**
   * Optional title for screen readers / accessibility.
   */
  title?: string;
  /**
   * Class name for styling with Tailwind CSS.
   */
  className?: string;
}
