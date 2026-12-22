import * as React from "react";

import { Building2, Layers, LayoutDashboard, Lock, type LucideIcon, Settings, Users } from "lucide-react";

import { Icons } from "@/components/ui/icon";
import type { AiPermission } from "@/lib/ai/permissions";

const KnowledgeBaseNavIcon = (props: React.ComponentProps<"svg">) => React.createElement(Icons.BookOpen, props);

const CortexNavIcon = (props: React.ComponentProps<"svg">) => React.createElement(Icons.Brain, props);

export type NavBadge = "new" | "soon";

export interface NavSubItem {
  id: string;
  title: string;
  url: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
  permission?: AiPermission;
  action?: "toggle-ai-assistant";
}

interface NavItemBase {
  id: string;
  title: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
  permission?: AiPermission;
  action?: "toggle-ai-assistant";
}

export interface NavMainLinkItem extends NavItemBase {
  url: string;
  subItems?: never;
}

export interface NavMainParentItem extends NavItemBase {
  subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    items: [
      {
        id: "dashboard",
        title: "Dashboard",
        url: "/dashboard/default",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 2,
    label: "Management",
    items: [
      {
        id: "organizations",
        title: "Organizations",
        url: "/dashboard/organizations",
        icon: Building2,
      },
      {
        id: "roles",
        title: "Roles and Permissions",
        url: "/dashboard/roles",
        icon: Lock,
      },
      {
        id: "users",
        title: "Users",
        url: "/dashboard/users",
        icon: Users,
      },
      {
        id: "queues",
        title: "Queues",
        url: "/dashboard/queues",
        icon: Layers,
      },
      {
        id: "settings",
        title: "Settings",
        url: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
  {
    id: 3,
    label: "Intelligence",
    items: [
      {
        id: "knowledge-base",
        title: "Knowledge Base",
        url: "/dashboard/ai/knowledge",
        icon: KnowledgeBaseNavIcon as unknown as LucideIcon,
      },
      {
        id: "cortex-ai",
        title: "Cortex AI",
        url: "/dashboard/ai/overview",
        icon: CortexNavIcon as unknown as LucideIcon,
      },
    ],
  },
];
