"use client";

import * as React from "react";

import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAiPermission } from "@/lib/ai/permissions";
import { cn } from "@/lib/utils";
import { useAiAssistantStore } from "@/stores/ai-assistant-store";

export function FloatingAssistantLauncher() {
  const pathname = usePathname();
  const canUseChat = useAiPermission("ai.agent.use");
  const isOpen = useAiAssistantStore((s) => s.isOpen);
  const toggleOpen = useAiAssistantStore((s) => s.toggleOpen);
  const launcherPlacement = useAiAssistantStore((s) => s.launcherPlacement);
  const floatingCorner = useAiAssistantStore((s) => s.floatingCorner);
  const setFloatingCorner = useAiAssistantStore((s) => s.setFloatingCorner);

  const [isDragging, setIsDragging] = React.useState(false);
  const dragStartX = React.useRef<number | null>(null);

  // Hidden on full-page chat, when permission lacking, or when not set to floating
  if (!canUseChat || launcherPlacement !== "floating" || pathname === "/dashboard/ai/chat") {
    return null;
  }

  // Pointer drag to switch bottom corner (left vs right)
  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    setIsDragging(false);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current !== null) {
      const deltaX = e.clientX - dragStartX.current;
      // If dragged significantly across the screen, swap sides
      if (Math.abs(deltaX) > 80) {
        if (deltaX > 0 && floatingCorner === "bottom-left") {
          setFloatingCorner("bottom-right");
        } else if (deltaX < 0 && floatingCorner === "bottom-right") {
          setFloatingCorner("bottom-left");
        }
      }
      dragStartX.current = null;
    }
    setTimeout(() => setIsDragging(false), 50);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isDragging) return;
    // Alt-click or double-click can also toggle corners quickly
    if (e.altKey) {
      setFloatingCorner(floatingCorner === "bottom-right" ? "bottom-left" : "bottom-right");
      return;
    }
    toggleOpen();
  };

  return (
    <div
      className={cn(
        "fixed z-40 transition-all duration-300 ease-in-out",
        // Positioned safely above pagination and toasts (bottom-8)
        "bottom-8",
        floatingCorner === "bottom-right" ? "right-6 sm:right-8" : "left-6 sm:left-8",
      )}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            size="lg"
            variant="default"
            onClick={handleClick}
            aria-label="Open AI Assistant (⌘⇧J)"
            data-ai-launcher="floating"
            className={cn(
              "group relative flex h-12 items-center gap-2 rounded-full px-4 shadow-xl ring-1 ring-border/50",
              "bg-primary text-primary-foreground hover:bg-primary/90",
              "transition-transform active:scale-95",
              isOpen && "ring-2 ring-primary ring-offset-2",
            )}
          >
            <Icons.Bot className="size-5 transition-transform group-hover:scale-110" />
            <span className="font-medium text-xs tracking-tight sm:inline">Assistant</span>
            <kbd className="hidden rounded bg-primary-foreground/20 px-1.5 py-0.5 font-mono text-[10px] text-primary-foreground sm:inline-block">
              ⌘⇧J
            </kbd>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top" align={floatingCorner === "bottom-right" ? "end" : "start"} className="text-xs">
          <span>AI Assistant (⌘⇧J)</span>
          <span className="block text-[10px] text-muted-foreground">Alt+Click or drag to swap corner</span>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
