"use client";

import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAiPermission } from "@/lib/ai/permissions";
import { useAiAssistantStore } from "@/stores/ai-assistant-store";

export function AiAssistantTrigger() {
  const canUseChat = useAiPermission("ai.agent.use");
  const isOpen = useAiAssistantStore((s) => s.isOpen);
  const toggleOpen = useAiAssistantStore((s) => s.toggleOpen);
  const launcherPlacement = useAiAssistantStore((s) => s.launcherPlacement);

  // Gated by permission and user preference
  if (!canUseChat || launcherPlacement !== "header") {
    return null;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={isOpen ? "secondary" : "ghost"}
          size="icon"
          onClick={toggleOpen}
          aria-label="Toggle AI Assistant (⌘⇧J)"
          data-ai-launcher="header"
          className="relative size-8 rounded-lg"
        >
          <Icons.Bot className="size-4 text-foreground" />
          <span className="sr-only">Toggle AI Assistant</span>
          {isOpen && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-primary" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="center" className="text-xs">
        AI Assistant <kbd className="ml-1 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">⌘⇧J</kbd>
      </TooltipContent>
    </Tooltip>
  );
}
