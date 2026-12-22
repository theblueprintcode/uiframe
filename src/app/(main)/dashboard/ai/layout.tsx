"use client";

import type * as React from "react";

import { usePathname } from "next/navigation";

import { AiSidebar } from "./_components/ai-sidebar";

export default function AiLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isKnowledgeBase = pathname.startsWith("/dashboard/ai/knowledge");

  if (isKnowledgeBase) {
    return <div className="p-8 h-full">{children}</div>;
  }

  return (
    <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0 p-8 h-full">
      <aside className="lg:w-1/5">
        <AiSidebar />
      </aside>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
