"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { aiClient } from "@/lib/ai/client";
import type { Credits } from "@/lib/ai/types";

interface CreditsStripProps {
  onRefreshTrigger?: () => void;
}

export function CreditsStrip({ onRefreshTrigger }: CreditsStripProps) {
  const [credits, setCredits] = React.useState<Credits | null>(null);
  const [loading, setLoading] = React.useState(true);

  const fetchCredits = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await aiClient.getCredits();
      setCredits(res);
    } catch (err) {
      console.error("Failed to fetch credits balance:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchCredits();
  }, [fetchCredits]);

  if (!credits && loading) {
    return (
      <div className="flex h-10 w-full animate-pulse items-center rounded-lg border border-border/40 bg-muted/20 px-3" />
    );
  }

  if (!credits) return null;

  const percentage = Math.min(100, Math.round((credits.balance / credits.limit) * 100));
  const isLow = percentage < 15;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 bg-card/60 px-3.5 py-2 text-xs backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <div className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icons.Flash className="size-3.5 text-primary" />
        </div>
        <div className="flex items-center gap-1.5 font-medium">
          <span className="text-muted-foreground">AI Credits:</span>
          <span className="font-semibold text-foreground">{credits.balance.toLocaleString()}</span>
          <span className="text-muted-foreground/60">/ {credits.limit.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex w-32 items-center gap-2 sm:w-44">
          <Progress value={percentage} className={`h-1.5 ${isLow ? "[&>div]:bg-amber-500" : "[&>div]:bg-primary"}`} />
          <span className="w-8 shrink-0 text-right font-mono text-[11px] text-muted-foreground">{percentage}%</span>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => {
                void fetchCredits();
                onRefreshTrigger?.();
              }}
              disabled={loading}
              className="text-muted-foreground hover:text-foreground"
            >
              <Icons.RotateCcw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="sr-only">Refresh credits</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Refresh balance</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
