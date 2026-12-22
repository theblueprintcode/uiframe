import * as React from "react";
// Multi-Library Imports
// Library 1: Hugeicons (modern, sleek stroke iconography)
import {
  AiSparklesIcon,
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  BookOpen01Icon,
  BotIcon,
  Calendar01Icon,
  Cancel01Icon,
  CheckmarkCircle01Icon,
  Clock01Icon,
  CloudUploadIcon,
  Comment01Icon,
  CommentAdd01Icon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  File01Icon,
  File02Icon,
  FileAddIcon,
  FlashIcon,
  Folder01Icon,
  FolderAddIcon,
  FolderOpenIcon,
  HardDriveIcon,
  Key01Icon,
  Loading03Icon,
  LockIcon,
  Maximize01Icon,
  MoreVerticalIcon,
  Note01Icon,
  PencilEdit01Icon,
  PlusSignIcon,
  RotateLeft01Icon,
  Search01Icon,
  Settings01Icon,
  Shield01Icon,
  SidebarLeft01Icon,
  SourceCodeIcon,
  Square01Icon,
  Tag01Icon,
  Tick01Icon,
  Upload01Icon,
  User02Icon,
} from "@hugeicons/core-free-icons";

// Library 2: Lucide (standard dashboard & data icons)
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Code,
  Database,
  ExternalLink,
  FileText,
  Filter,
  Grid,
  Hash,
  HelpCircle,
  Info,
  Layers,
  Link as LinkIcon,
  Lock,
  Menu,
  Minimize2,
  MoreHorizontal,
  Pause,
  Pin,
  Play,
  RefreshCw,
  RotateCw,
  Send,
  Share2,
  ShieldCheck,
  Star,
  Tag,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Unlock,
  Users,
} from "lucide-react";

import type { CustomSvgDefinition, IconDefinition, IconName } from "./types";

/**
 * --------------------------------------------------------------------------
 * CUSTOM BLUEPRINT CODE SVG ICONS
 * --------------------------------------------------------------------------
 * These custom SVG definitions represent proprietary brand marks and shapes
 * that can be rendered seamlessly through the universal Icon component.
 */
export const BLUEPRINT_CUSTOM_ICONS: Record<string, CustomSvgDefinition> = {
  "blueprint-logo": {
    viewBox: "0 0 24 24",
    content: (
      <>
        <path
          d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 22V12"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2 2"
        />
      </>
    ),
  },
  "blueprint-mark": {
    viewBox: "0 0 24 24",
    content: (
      <path
        d="M4 4h16v16H4V4zm4 4v8m8-8v8m-8-4h8"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  "blueprint-grid": {
    viewBox: "0 0 24 24",
    content: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" />
        <path d="M3 9h18M3 15h18M9 3v18M15 3v18" fill="none" stroke="currentColor" strokeDasharray="1 2" />
      </>
    ),
  },
};

/**
 * --------------------------------------------------------------------------
 * THE BLUEPRINT CODE - CENTRAL ICON REGISTRY
 * --------------------------------------------------------------------------
 * Maps stable, semantic application names to their underlying provider
 * (Hugeicons, Lucide, Custom SVGs, etc.).
 *
 * TO SWAP AN ICON LIBRARY TOMORROW:
 * 1. Change the mapped icon here in this file.
 * 2. That's it! Zero code changes needed across pages or components.
 */
export const ICON_REGISTRY: Record<string, IconDefinition> = {
  // === AI & INTELLIGENCE (Hugeicons Primary) ===
  sparkles: AiSparklesIcon,
  ai: AiSparklesIcon,
  bot: BotIcon,
  user: User02Icon,
  users: Users,
  brain: AiSparklesIcon,
  message: Comment01Icon,
  "message-square": Comment01Icon,
  "message-add": CommentAdd01Icon,
  send: Send,
  "thumb-up": ThumbsUp,
  "thumb-down": ThumbsDown,
  "book-open": BookOpen01Icon,
  database: Database,

  // === CORE UI & ACTIONS ===
  search: Search01Icon,
  settings: Settings01Icon,
  "settings-sliders": Settings01Icon,
  upload: Upload01Icon,
  "cloud-upload": CloudUploadIcon,
  "upload-cloud": CloudUploadIcon,
  download: Download01Icon,
  folder: Folder01Icon,
  "folder-open": FolderOpenIcon,
  "folder-plus": FolderAddIcon,
  "folder-add": FolderAddIcon,
  file: File01Icon,
  "file-alt": File02Icon,
  "file-text": FileText,
  "file-add": FileAddIcon,
  "file-plus": FileAddIcon,
  "file-code": Code,
  note: Note01Icon,
  shield: Shield01Icon,
  "shield-check": ShieldCheck,
  lock: LockIcon,
  unlock: Unlock,
  trash: Delete02Icon,
  delete: Delete02Icon,
  edit: PencilEdit01Icon,
  pencil: PencilEdit01Icon,
  copy: Copy01Icon,
  share: Share2,
  "external-link": ExternalLink,
  "more-vertical": MoreVerticalIcon,
  "more-horizontal": MoreHorizontal,
  menu: Menu,
  sidebar: SidebarLeft01Icon,
  "sidebar-left": SidebarLeft01Icon,
  "sidebar-right": SidebarLeft01Icon,
  close: Cancel01Icon,
  cancel: Cancel01Icon,
  x: Cancel01Icon,
  plus: PlusSignIcon,
  minus: Square01Icon,
  filter: Filter,
  pin: Pin,
  star: Star,
  zap: FlashIcon,
  flash: FlashIcon,
  key: Key01Icon,
  maximize: Maximize01Icon,
  minimize: Minimize2,

  // === FEEDBACK & STATUS ===
  check: Tick01Icon,
  tick: Tick01Icon,
  "check-circle": CheckmarkCircle01Icon,
  alert: AlertCircleIcon,
  "alert-circle": AlertCircleIcon,
  "alert-triangle": AlertTriangle,
  info: Info,
  help: HelpCircle,
  refresh: RotateLeft01Icon,
  "rotate-cw": RotateCw,
  "rotate-ccw": RotateLeft01Icon,
  loading: Loading03Icon,
  spinner: Loading03Icon,

  // === NAVIGATION & DIRECTION ===
  "chevron-down": ChevronDown,
  "chevron-up": ChevronUp,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  "chevrons-left": ChevronsLeft,
  "chevrons-right": ChevronsRight,
  "arrow-up": ArrowUp01Icon,
  "arrow-down": ArrowDown01Icon,
  "arrow-left": ArrowLeft01Icon,
  "arrow-right": ArrowRight01Icon,
  "arrow-up-right": ArrowUpRight,
  "arrow-up-down": ArrowUpDownIcon,

  // === DATA & MEDIA ===
  code: SourceCodeIcon,
  "source-code": SourceCodeIcon,
  terminal: Terminal,
  layers: Layers,
  grid: Grid,
  calendar: Calendar01Icon,
  clock: Clock01Icon,
  tag: Tag01Icon,
  hash: Hash,
  link: LinkIcon,
  play: Play,
  pause: Pause,
  stop: Square01Icon,
  "hard-drive": HardDriveIcon,

  // === THE BLUEPRINT CODE BRAND ICONS ===
  "blueprint-logo": BLUEPRINT_CUSTOM_ICONS["blueprint-logo"],
  "blueprint-mark": BLUEPRINT_CUSTOM_ICONS["blueprint-mark"],
  "blueprint-grid": BLUEPRINT_CUSTOM_ICONS["blueprint-grid"],
};

/**
 * Dynamic registry storage for runtime or plugin extensions.
 */
const dynamicRegistry = new Map<string, IconDefinition>();

/**
 * Register a single icon into the system.
 * Allows plugins or apps to add custom SVGs or override existing icons dynamically.
 */
export function registerIcon(name: string, definition: IconDefinition): void {
  dynamicRegistry.set(name.toLowerCase(), definition);
}

/**
 * Register multiple icons into the system at once.
 */
export function registerIcons(definitions: Record<string, IconDefinition>): void {
  for (const [name, definition] of Object.entries(definitions)) {
    registerIcon(name, definition);
  }
}

/**
 * Check if an icon is registered in either static or dynamic registries.
 */
export function hasIcon(name: string): boolean {
  const key = name.toLowerCase();
  return dynamicRegistry.has(key) || key in ICON_REGISTRY;
}

/**
 * Retrieve the icon definition for a given semantic name.
 * Searches dynamic registry first (for overrides), then falls back to static registry.
 */
export function getIconDefinition(name: string): IconDefinition | undefined {
  const key = name.toLowerCase();
  return dynamicRegistry.get(key) ?? ICON_REGISTRY[key];
}

/**
 * Helper to construct a custom SVG definition easily.
 */
export function createCustomSvgIcon(
  viewBox: string,
  contentOrPath: React.ReactNode | string,
): CustomSvgDefinition {
  if (typeof contentOrPath === "string") {
    return {
      viewBox,
      path: contentOrPath,
    };
  }
  return {
    viewBox,
    content: contentOrPath,
  };
}
