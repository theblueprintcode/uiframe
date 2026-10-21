"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const sidebarNavItems = [
  {
    title: "General",
    href: "/dashboard/settings",
  },
  {
    title: "Profile",
    href: "/dashboard/settings/profile",
  },
  {
    title: "Organization",
    href: "/dashboard/settings/organization",
  },
  {
    title: "Appearance",
    href: "/dashboard/settings/appearance",
  },
  {
    title: "Login Screen",
    href: "/dashboard/settings/login",
  },
  {
    title: "Queue Management",
    href: "/dashboard/settings/queues",
  },
];

export function SettingsSidebar() {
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
