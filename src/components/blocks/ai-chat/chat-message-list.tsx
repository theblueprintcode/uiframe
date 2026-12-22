"use client";

import { Icons } from "@/components/ui/icon";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { PAGE_SUGGESTED_PROMPTS, useCurrentAiContext } from "@/lib/ai/context";
import type { ExtendedChatMessage } from "@/lib/ai/types";

import { ChatMessageItem } from "./chat-message-item";

interface ChatMessageListProps {
  messages: ExtendedChatMessage[];
  onRetry?: (messageId: string) => void;
  onApprovalResolved?: (approved: boolean) => void;
  onSelectPrompt?: (prompt: string) => void;
}

export function ChatMessageList({ messages, onRetry, onApprovalResolved, onSelectPrompt }: ChatMessageListProps) {
  const { snapshot } = useCurrentAiContext();
  const pageKey = (snapshot?.page?.toLowerCase() || "default") as keyof typeof PAGE_SUGGESTED_PROMPTS;
  const suggestions = PAGE_SUGGESTED_PROMPTS[pageKey] || PAGE_SUGGESTED_PROMPTS.default;

  if (messages.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-muted-foreground">
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icons.Sparkles className="size-6" />
        </div>
        <h3 className="font-semibold text-base text-foreground">How can I assist you today?</h3>
        <p className="mt-1 max-w-sm text-muted-foreground text-xs leading-relaxed">
          Ask questions grounded across your company's documents, SOPs, architectural guidelines, or active screen
          context.
        </p>

        {/* Dynamic Contextual Suggested Prompts */}
        <div className="mt-5 flex w-full max-w-md flex-col gap-2 text-left">
          <span className="px-1 font-medium text-[11px] text-muted-foreground/80">
            Suggested for {snapshot?.title || "dashboard"}:
          </span>
          <div className="flex flex-col gap-1.5">
            {suggestions.slice(0, 3).map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onSelectPrompt?.(prompt)}
                className="group flex items-center justify-between rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-left text-xs transition-all hover:border-primary/40 hover:bg-muted/60 active:scale-[0.99]"
              >
                <span className="font-normal text-foreground/90 group-hover:text-foreground">"{prompt}"</span>
                <Icons.ArrowRight className="size-3 text-muted-foreground opacity-50 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <MessageScrollerProvider>
      <MessageScroller className="size-full min-h-0 flex-1">
        <MessageScrollerViewport className="p-4 sm:p-5">
          <MessageScrollerContent className="gap-2">
            {messages.map((message, idx) => (
              <MessageScrollerItem key={message.id || idx} scrollAnchor={idx === messages.length - 1}>
                <ChatMessageItem
                  message={message}
                  onRetry={message.role === "assistant" && onRetry ? () => onRetry(message.id) : undefined}
                  onApprovalResolved={onApprovalResolved}
                />
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton direction="end" />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
