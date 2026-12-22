"use client";

import * as React from "react";

import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ExtendedChatMessage } from "@/lib/ai/types";

import { SourcesFooter } from "./citation-popover";
import { HumanApprovalCard } from "./human-approval-card";
import { MarkdownRenderer } from "./markdown-renderer";
import { ToolActivityStep } from "./tool-activity-step";

interface ChatMessageItemProps {
  message: ExtendedChatMessage;
  onRetry?: () => void;
  onApprovalResolved?: (approved: boolean) => void;
}

export function ChatMessageItem({ message, onRetry, onApprovalResolved }: ChatMessageItemProps) {
  const [copied, setCopied] = React.useState(false);
  const isUser = message.role === "user";

  const handleCopy = () => {
    if (!message.content) return;
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <div className="my-3 flex w-full justify-end gap-2.5">
        <div className="flex max-w-[85%] flex-col items-end sm:max-w-[75%]">
          <div className="rounded-2xl rounded-tr-xs bg-primary px-3.5 py-2 text-primary-foreground text-xs leading-relaxed shadow-xs sm:text-sm">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          <span className="mt-1 text-[10px] text-muted-foreground/60">
            {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>

        <Avatar className="size-7 shrink-0 border border-primary/20 bg-primary/10 text-primary">
          <AvatarFallback className="font-semibold text-[11px]">
            <Icons.User className="size-3.5" />
          </AvatarFallback>
        </Avatar>
      </div>
    );
  }

  // Assistant Message
  return (
    <div className="group my-3 flex w-full justify-start gap-2.5">
      <Avatar className="mt-0.5 size-7 shrink-0 border border-primary/20 bg-primary/10 text-primary">
        <AvatarFallback className="font-semibold text-[11px]">
          <Icons.Bot className="size-3.5" />
        </AvatarFallback>
      </Avatar>

      <div className="flex min-w-0 max-w-[90%] flex-col items-start sm:max-w-[85%]">
        <div className="w-full rounded-2xl rounded-tl-xs border border-border/80 bg-card p-3 text-xs shadow-xs transition-colors sm:p-4 sm:text-sm">
          {/* Tool Activities */}
          {message.toolCalls && message.toolCalls.length > 0 && (
            <div className="mb-2.5 space-y-1">
              {message.toolCalls.map((tool) => (
                <ToolActivityStep key={tool.callId} tool={tool} />
              ))}
            </div>
          )}

          {/* Markdown Content */}
          {message.content ? (
            <MarkdownRenderer content={message.content} isStreaming={message.isStreaming} />
          ) : message.isStreaming ? (
            <div className="flex animate-pulse items-center gap-1.5 py-1 text-muted-foreground text-xs">
              <span className="size-1.5 animate-ping rounded-full bg-primary" />
              <span>Thinking and searching knowledge base...</span>
            </div>
          ) : null}

          {/* Inline Streaming Cursor */}
          {message.isStreaming && message.content && (
            <span className="ml-1 inline-block size-2 animate-pulse rounded-full bg-primary align-baseline" />
          )}

          {/* Human Approval Required Card */}
          {message.approval && (
            <HumanApprovalCard approval={message.approval} onApprovalResolved={onApprovalResolved} />
          )}

          {/* Sources and Citations Footer */}
          {message.citations && message.citations.length > 0 && <SourcesFooter citations={message.citations} />}

          {/* Error Banner */}
          {message.error && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-destructive text-xs">
              <span>{message.error}</span>
              {onRetry && (
                <Button
                  size="xs"
                  variant="outline"
                  onClick={onRetry}
                  className="h-6 gap-1 border-destructive/30 text-[11px] text-destructive"
                >
                  <Icons.RotateCcw className="size-3" />
                  <span>Retry</span>
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Action strip below assistant message */}
        <div className="mt-1 flex items-center gap-2 px-1 text-[10px] text-muted-foreground/60 opacity-0 transition-opacity group-hover:opacity-100">
          <span>{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>

          {message.content && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleCopy}
                  className="size-5 text-muted-foreground hover:text-foreground"
                >
                  {copied ? <Icons.Check className="size-3 text-emerald-500" /> : <Icons.Copy className="size-3" />}
                  <span className="sr-only">Copy response</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">Copy markdown</TooltipContent>
            </Tooltip>
          )}

          {onRetry && !message.isStreaming && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={onRetry}
                  className="size-5 text-muted-foreground hover:text-foreground"
                >
                  <Icons.RotateCcw className="size-3" />
                  <span className="sr-only">Regenerate</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">Regenerate answer</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  );
}
