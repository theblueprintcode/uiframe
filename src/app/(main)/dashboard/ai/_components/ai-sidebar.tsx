"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const sidebarNavItems = [
  {
    title: "Overview",
    href: "/dashboard/ai/overview",
  },
  {
    title: "Agents",
    href: "/dashboard/ai/agents",
  },
  {
    title: "Logs, Speed & History",
    href: "/dashboard/ai/usage",
  },
  {
    title: "Models & Keys",
    href: "/dashboard/ai/models",
  },
  {
    title: "Settings & Config",
    href: "/dashboard/ai/settings",
  },
];

export function AiSidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1">
      {sidebarNavItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            buttonVariants({ variant: "ghost" }),
            pathname === item.href ? "bg-muted hover:bg-muted" : "hover:bg-transparent hover:underline",
            "justify-start",
          )}
        >
          {item.title}
        </Link>
      ))}
    </nav>
  );
}
