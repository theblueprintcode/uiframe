"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Icons } from "@/components/ui/icon";
import type { ToolActivityItem } from "@/lib/ai/types";
import { cn } from "@/lib/utils";

interface ToolActivityStepProps {
  tool: ToolActivityItem;
}

export function ToolActivityStep({ tool }: ToolActivityStepProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="my-1.5 overflow-hidden rounded-lg border border-border/70 bg-muted/25 text-xs transition-colors"
    >
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between p-2 text-left outline-none transition-colors hover:bg-muted/40 focus-visible:ring-1 focus-visible:ring-ring"
        >
          <div className="flex min-w-0 items-center gap-2">
            {tool.status === "running" && <Icons.Loading className="size-3.5 shrink-0 animate-spin text-sky-500" />}
            {tool.status === "done" && <Icons.CheckCircle className="size-3.5 shrink-0 text-emerald-500" />}
            {tool.status === "failed" && <Icons.AlertCircle className="size-3.5 shrink-0 text-destructive" />}

            <span className="truncate font-medium text-foreground/90">{tool.label || tool.name}</span>
          </div>

          <div className="ml-2 flex shrink-0 items-center gap-1.5">
            <Badge
              variant="outline"
              className={cn(
                "px-1 py-0 font-mono text-[10px]",
                tool.status === "running" && "border-sky-500/30 text-sky-600 dark:text-sky-400",
                tool.status === "done" && "border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
                tool.status === "failed" && "border-destructive/30 text-destructive",
              )}
            >
              {tool.status}
            </Badge>
            {open ? (
              <Icons.ArrowDown className="size-3.5 text-muted-foreground" />
            ) : (
              <Icons.ArrowRight className="size-3.5 text-muted-foreground" />
            )}
          </div>
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent className="space-y-1.5 border-border/50 border-t bg-background/50 p-2.5">
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <Icons.SourceCode className="size-3" />
          <span>tool: {tool.name}</span>
          <span className="text-muted-foreground/40">•</span>
          <span>id: {tool.callId}</span>
        </div>

        {tool.summary && (
          <div className="rounded border border-border/60 bg-muted/40 p-2 font-mono text-[11px] text-foreground/80 leading-relaxed">
            {tool.summary}
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
