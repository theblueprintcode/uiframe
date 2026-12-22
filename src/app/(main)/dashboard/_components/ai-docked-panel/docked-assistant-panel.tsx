"use client";

import * as React from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AiChatPanel } from "@/components/blocks/ai-chat/ai-chat-panel";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icons } from "@/components/ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAiPermission } from "@/lib/ai/permissions";
import { cn } from "@/lib/utils";
import { useAiAssistantStore } from "@/stores/ai-assistant-store";

interface DockedAssistantPanelProps {
  className?: string;
  onClose?: () => void;
}

export function DockedAssistantPanel({ className, onClose }: DockedAssistantPanelProps) {
  const router = useRouter();
  const canUseChat = useAiPermission("ai.agent.use");
  const setIsOpen = useAiAssistantStore((s) => s.setIsOpen);
  const activeThreadId = useAiAssistantStore((s) => s.activeThreadId);
  const launcherPlacement = useAiAssistantStore((s) => s.launcherPlacement);
  const setLauncherPlacement = useAiAssistantStore((s) => s.setLauncherPlacement);
  const floatingCorner = useAiAssistantStore((s) => s.floatingCorner);
  const setFloatingCorner = useAiAssistantStore((s) => s.setFloatingCorner);

  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleClose = React.useCallback(() => {
    setIsOpen(false);
    onClose?.();

    // Return focus to active launcher
    const launcher =
      document.querySelector<HTMLElement>('[data-ai-launcher="header"]') ||
      document.querySelector<HTMLElement>('[data-ai-launcher="floating"]');
    launcher?.focus();
  }, [setIsOpen, onClose]);

  // Handle Esc key to close when focused inside panel
  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        handleClose();
      }
    },
    [handleClose],
  );

  // Navigate to full-page chat carrying active thread
  const handleOpenFullPage = () => {
    setIsOpen(false);
    router.push("/dashboard/ai/chat");
  };

  if (!canUseChat) return null;

  return (
    <aside
      ref={containerRef}
      aria-label="AI Assistant Panel"
      onKeyDown={handleKeyDown}
      className={cn("flex h-full w-full flex-col border-border border-l bg-background", className)}
    >
      {/* Docked Panel Header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b bg-muted/20 px-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icons.Bot className="size-4" />
          </div>
          <div className="min-w-0">
            <span className="block truncate font-semibold text-xs">AI Assistant</span>
            <span className="-mt-0.5 block text-[10px] text-muted-foreground">Docked Agent</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Open Full Page */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleOpenFullPage}
                className="size-7 rounded-md text-muted-foreground hover:text-foreground"
                aria-label="Open full page"
              >
                <Icons.Maximize className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Open full page
            </TooltipContent>
          </Tooltip>

          {/* Launcher Preference & Settings Menu */}
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 rounded-md text-muted-foreground hover:text-foreground"
                    aria-label="Assistant preferences"
                  >
                    <Icons.Settings className="size-3.5" />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                Launcher & Settings
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="end" className="w-56 text-xs">
              <DropdownMenuLabel className="font-semibold text-[11px] text-muted-foreground">
                Launcher Style
              </DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={launcherPlacement}
                onValueChange={(val) => setLauncherPlacement(val as "header" | "floating" | "off")}
              >
                <DropdownMenuRadioItem value="header" className="text-xs">
                  Header Button
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="floating" className="text-xs">
                  Floating Bubble
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="off" className="text-xs">
                  Off (Keyboard Only: ⌘⇧J)
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>

              {launcherPlacement === "floating" && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="text-xs">Corner Position</DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="text-xs">
                      <DropdownMenuRadioGroup
                        value={floatingCorner}
                        onValueChange={(val) => setFloatingCorner(val as "bottom-right" | "bottom-left")}
                      >
                        <DropdownMenuRadioItem value="bottom-right">Bottom Right</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="bottom-left">Bottom Left</DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                </>
              )}

              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="text-xs">
                <Link href="/dashboard/ai/overview" className="flex items-center gap-2">
                  <Icons.Sparkles className="size-3.5 text-primary" />
                  <span>AI Product Overview</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="text-xs">
                <Link href="/dashboard/ai/settings" className="flex items-center gap-2">
                  <Icons.Lock className="size-3.5 text-muted-foreground" />
                  <span>AI Governance Settings</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Close Panel */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="size-7 rounded-md text-muted-foreground hover:text-foreground"
                aria-label="Close assistant panel (Esc)"
              >
                <Icons.X className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Close <kbd className="ml-1 font-mono text-[10px]">Esc</kbd>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Embedded Chat Panel */}
      <div className="min-h-0 min-w-0 flex-1">
        <AiChatPanel embedded initialThreadId={activeThreadId ?? undefined} className="h-full border-none" />
      </div>
    </aside>
  );
}
