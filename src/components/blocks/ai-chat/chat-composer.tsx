"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCurrentAiContext } from "@/lib/ai/context";
import { useAiAssistantStore } from "@/stores/ai-assistant-store";

interface ChatComposerProps {
  onSendMessage: (content: string) => void;
  onStopGeneration?: () => void;
  isStreaming?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatComposer({
  onSendMessage,
  onStopGeneration,
  isStreaming = false,
  disabled = false,
  placeholder = "Ask about company knowledge, security playbooks, or platform policies...",
}: ChatComposerProps) {
  const inputDraft = useAiAssistantStore((s) => s.inputDraft);
  const setInputDraft = useAiAssistantStore((s) => s.setInputDraft);
  const shareScreenContext = useAiAssistantStore((s) => s.shareScreenContext);
  const { snapshot, isDismissed, dismissContext } = useCurrentAiContext();

  const [input, setInput] = React.useState(inputDraft);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Sync external draft changes if needed
  React.useEffect(() => {
    if (inputDraft !== input && inputDraft !== "") {
      setInput(inputDraft);
    }
  }, [inputDraft, input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isStreaming) {
      onStopGeneration?.();
      return;
    }

    const trimmed = input.trim();
    if (!trimmed || disabled) return;

    onSendMessage(trimmed);
    setInput("");
    setInputDraft("");

    // Reset textarea height
    const el = textareaRef.current as HTMLTextAreaElement | null;
    if (el) {
      el.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    setInputDraft(val);
    // Auto-expand textarea up to max-height
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  const showContextChip = shareScreenContext && snapshot && !isDismissed;
  const selectionCount = Array.isArray(snapshot?.selection) ? snapshot.selection.length : 0;

  return (
    <div className="flex flex-col gap-1.5">
      {/* Screen-aware context indicator chip */}
      {showContextChip && (
        <div className="flex items-center justify-between px-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-medium text-[11px] text-primary">
            <Icons.Layers className="size-3 shrink-0" />
            <span className="max-w-[240px] truncate">
              Using: <strong>{snapshot.title}</strong>
              {selectionCount > 0 ? ` (${selectionCount} selected)` : ""}
            </span>
            <button
              type="button"
              onClick={dismissContext}
              title="Exclude this screen context from next prompt"
              className="ml-0.5 rounded-full p-0.5 text-primary/70 transition-colors hover:bg-primary/20 hover:text-primary"
            >
              <Icons.X className="size-2.5" />
              <span className="sr-only">Dismiss screen context</span>
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="relative rounded-2xl border border-border/80 bg-background/95 p-2 shadow-xs transition-colors focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-ring/40"
      >
        <Textarea
          ref={textareaRef}
          data-ai-composer="true"
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled && !isStreaming}
          rows={1}
          className="max-h-[180px] min-h-[44px] w-full resize-none border-0 bg-transparent px-2.5 py-2 text-xs shadow-none placeholder:text-muted-foreground/70 focus-visible:ring-0 sm:text-sm"
        />

        <div className="flex items-center justify-between border-border/40 border-t px-2 pt-2 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Icons.Sparkles className="size-3 text-primary" />
            <span className="hidden sm:inline">Grounding on active tenant knowledge</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[10px] text-muted-foreground/60 sm:inline">
              Press <kbd className="rounded bg-muted px-1 py-0.5 font-mono">Enter</kbd> to send,{" "}
              <kbd className="rounded bg-muted px-1 py-0.5 font-mono">Shift+Enter</kbd> for newline
            </span>

            {isStreaming ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="destructive"
                    onClick={onStopGeneration}
                    className="size-7 gap-1 rounded-full shadow-xs"
                  >
                    <Icons.Stop className="size-3" />
                    <span className="sr-only">Stop generating</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Stop generating</TooltipContent>
              </Tooltip>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="submit"
                    size="icon-xs"
                    disabled={!input.trim() || disabled}
                    className="size-7 rounded-full shadow-xs"
                  >
                    <Icons.ArrowUp className="size-3.5" />
                    <span className="sr-only">Send message</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Send prompt</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
