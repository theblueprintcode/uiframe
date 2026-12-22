"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Citation } from "@/lib/ai/types";

interface CitationCardProps {
  citation: Citation;
  index: number;
}

export function CitationDetails({ citation, index }: CitationCardProps) {
  return (
    <div className="space-y-3 p-1 text-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary/10 font-mono font-semibold text-[11px] text-primary">
            {index + 1}
          </div>
          <span className="truncate font-semibold text-xs" title={citation.sourceName}>
            {citation.sourceName}
          </span>
        </div>

        {citation.scope === "platform" ? (
          <Badge
            variant="secondary"
            className="shrink-0 border-purple-500/20 bg-purple-500/10 text-[10px] text-purple-700 dark:text-purple-300"
          >
            <Icons.Shield className="mr-0.5 size-2.5" />
            Platform
          </Badge>
        ) : (
          <Badge variant="outline" className="shrink-0 text-[10px] text-muted-foreground">
            Tenant
          </Badge>
        )}
      </div>

      {/* Snippet Quote */}
      <div className="rounded-lg border border-border/80 bg-muted/30 p-2.5 font-sans text-[11.5px] text-muted-foreground italic leading-relaxed">
        "{citation.snippet}"
      </div>

      {/* Metadata footer */}
      <div className="flex items-center justify-between font-mono text-[10.5px] text-muted-foreground/80">
        <span>Chunk: {citation.chunkId}</span>
        {citation.page !== undefined && <span>Page: {citation.page}</span>}
      </div>
    </div>
  );
}

export function InlineCitationBadge({ citation, index }: CitationCardProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`View citation ${index + 1}: ${citation.sourceName}`}
          className="mx-0.5 inline-flex cursor-pointer items-center justify-center rounded bg-primary/10 px-1 py-0.2 align-super font-mono font-semibold text-[10px] text-primary transition-colors hover:bg-primary/20"
        >
          [{index + 1}]
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-3 shadow-lg" align="center" side="top">
        <CitationDetails citation={citation} index={index} />
      </PopoverContent>
    </Popover>
  );
}

export function SourcesFooter({ citations }: { citations: Citation[] }) {
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-3.5 border-border/60 border-t pt-2.5">
      <div className="mb-2 flex items-center gap-1.5 font-semibold text-muted-foreground text-xs">
        <Icons.BookOpen className="size-3.5 text-primary" />
        <span>Sources ({citations.length})</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {citations.map((citation, idx) => (
          <Popover key={citation.chunkId}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="xs"
                className="h-6 gap-1.5 border-border/80 bg-card/60 px-2 font-normal text-[11px] transition-colors hover:bg-muted/60"
              >
                <span className="font-mono font-semibold text-primary">[{idx + 1}]</span>
                <span className="max-w-36 truncate">{citation.sourceName}</span>
                {citation.scope === "platform" && (
                  <span className="size-1.5 rounded-full bg-purple-500" title="Platform scope" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-3 shadow-lg" align="start" side="top">
              <CitationDetails citation={citation} index={idx} />
            </PopoverContent>
          </Popover>
        ))}
      </div>
    </div>
  );
}
