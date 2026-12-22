"use client";

import * as React from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { aiClient } from "@/lib/ai/client";
import { sanitizeAndCapContext, useCurrentAiContext } from "@/lib/ai/context";
import { useAiPermission } from "@/lib/ai/permissions";
import type { ChatThread, Credits, ExtendedChatMessage, SSEEvent } from "@/lib/ai/types";
import { cn } from "@/lib/utils";
import { useAiAssistantStore } from "@/stores/ai-assistant-store";

import { ChatComposer } from "./chat-composer";
import { ChatMessageList } from "./chat-message-list";
import { ChatThreadList } from "./chat-thread-list";

interface AiChatPanelProps {
  initialThreadId?: string;
  embedded?: boolean;
  className?: string;
}

export function AiChatPanel({ initialThreadId, embedded = false, className }: AiChatPanelProps) {
  const storedActiveThreadId = useAiAssistantStore((s) => s.activeThreadId);
  const setStoredActiveThreadId = useAiAssistantStore((s) => s.setActiveThreadId);
  const shareScreenContext = useAiAssistantStore((s) => s.shareScreenContext);
  const setIsStreamingStore = useAiAssistantStore((s) => s.setIsStreaming);
  const { snapshot, isDismissed } = useCurrentAiContext();

  const [threads, setThreads] = React.useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadIdLocal] = React.useState<string | null>(
    initialThreadId ?? storedActiveThreadId ?? null,
  );

  const setActiveThreadId = React.useCallback(
    (id: string | null) => {
      setActiveThreadIdLocal(id);
      setStoredActiveThreadId(id);
    },
    [setStoredActiveThreadId],
  );
  const [messages, setMessages] = React.useState<ExtendedChatMessage[]>([]);
  const [threadsLoading, setThreadsLoading] = React.useState(true);
  const [_messagesLoading, setMessagesLoading] = React.useState(false);
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = React.useState(false);

  // Credits & Error states
  const [credits, setCredits] = React.useState<Credits | null>(null);
  const [isOutOfCredits, setIsOutOfCredits] = React.useState(false);
  const [aiUnavailable, setAiUnavailable] = React.useState(false);

  const abortControllerRef = React.useRef<AbortController | null>(null);
  const canUseChat = useAiPermission("ai.agent.use");

  // Fetch threads & credits on load
  const loadThreads = React.useCallback(async () => {
    try {
      setThreadsLoading(true);
      const [fetchedThreads, fetchedCredits] = await Promise.all([
        aiClient.listThreads(),
        aiClient.getCredits().catch(() => null),
      ]);
      setThreads(fetchedThreads);
      if (fetchedCredits) {
        setCredits(fetchedCredits);
        setIsOutOfCredits(fetchedCredits.balance <= 0);
      }

      if (fetchedThreads.length > 0 && !activeThreadId) {
        setActiveThreadId(fetchedThreads[0].id);
      } else if (fetchedThreads.length === 0) {
        // Auto-create initial thread if none exist
        const initial = await aiClient.createThread("Welcome to AI Assistant");
        setThreads([initial]);
        setActiveThreadId(initial.id);
      }
    } catch (err) {
      console.error("Failed to load AI threads:", err);
    } finally {
      setThreadsLoading(false);
    }
  }, [activeThreadId, setActiveThreadId]);

  React.useEffect(() => {
    if (canUseChat) {
      void loadThreads();
    }
  }, [canUseChat, loadThreads]);

  // Load messages whenever active thread changes
  React.useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }

    let active = true;
    const fetchMsgs = async () => {
      try {
        setMessagesLoading(true);
        const res = await aiClient.getMessages(activeThreadId);
        if (active) {
          setMessages(res.map((m) => ({ ...m, citations: m.citations || [] })));
        }
      } catch (err) {
        console.error("Failed to fetch messages for thread:", err);
      } finally {
        if (active) setMessagesLoading(false);
      }
    };

    void fetchMsgs();
    return () => {
      active = false;
    };
  }, [activeThreadId]);

  const handleNewThread = async () => {
    try {
      const created = await aiClient.createThread();
      setThreads((prev) => [created, ...prev]);
      setActiveThreadId(created.id);
      setMessages([]);
      setShowMobileSidebar(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create conversation");
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === "assistant" && last.isStreaming) {
        return [...prev.slice(0, -1), { ...last, isStreaming: false }];
      }
      return prev;
    });
  };

  const handleSendMessage = async (content: string) => {
    if (!activeThreadId || isStreaming || isOutOfCredits) return;

    // Reset error banners
    setAiUnavailable(false);

    // Compute sanitized page context if enabled and not dismissed
    const activeContext =
      shareScreenContext && snapshot && !isDismissed
        ? sanitizeAndCapContext(snapshot as unknown as Record<string, unknown>)
        : undefined;

    // 1. Append user message optimistically
    const userMsgId = `user-${Date.now()}`;
    const userMsg: ExtendedChatMessage = {
      id: userMsgId,
      threadId: activeThreadId,
      role: "user",
      content,
      citations: [],
      createdAt: new Date().toISOString(),
      pageContext: activeContext,
    };

    // 2. Append empty placeholder assistant message
    const assistantMsgId = `asst-${Date.now()}`;
    const assistantMsg: ExtendedChatMessage = {
      id: assistantMsgId,
      threadId: activeThreadId,
      role: "assistant",
      content: "",
      citations: [],
      toolCalls: [],
      isStreaming: true,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setIsStreaming(true);
    setIsStreamingStore(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await aiClient.streamChatMessage(
        activeThreadId,
        content,
        {
          onEvent: (event: SSEEvent) => {
            setMessages((prev) => {
              const currentAssistant = prev[prev.length - 1];
              if (currentAssistant?.role !== "assistant") return prev;

              switch (event.event) {
                case "run":
                  return [
                    ...prev.slice(0, -1),
                    { ...currentAssistant, id: event.data.messageId || currentAssistant.id },
                  ];

                case "token":
                  return [
                    ...prev.slice(0, -1),
                    {
                      ...currentAssistant,
                      content: (currentAssistant.content || "") + event.data.text,
                    },
                  ];

                case "citation":
                  return [
                    ...prev.slice(0, -1),
                    {
                      ...currentAssistant,
                      citations: [...(currentAssistant.citations || []), event.data],
                    },
                  ];

                case "tool_call":
                  return [
                    ...prev.slice(0, -1),
                    {
                      ...currentAssistant,
                      toolCalls: [
                        ...(currentAssistant.toolCalls || []),
                        {
                          callId: event.data.callId,
                          name: event.data.name,
                          label: event.data.label,
                          status: "running",
                        },
                      ],
                    },
                  ];

                case "tool_result":
                  return [
                    ...prev.slice(0, -1),
                    {
                      ...currentAssistant,
                      toolCalls: (currentAssistant.toolCalls || []).map((tc) =>
                        tc.callId === event.data.callId
                          ? {
                              ...tc,
                              status: event.data.ok ? "done" : "failed",
                              summary: event.data.summary,
                            }
                          : tc,
                      ),
                    },
                  ];

                case "approval_required":
                  return [
                    ...prev.slice(0, -1),
                    {
                      ...currentAssistant,
                      approval: {
                        runId: event.data.runId,
                        action: event.data.action,
                        description: event.data.description,
                        status: "pending",
                      },
                    },
                  ];

                case "error":
                  if (event.data.code === "out_of_credits") {
                    setIsOutOfCredits(true);
                  } else if (event.data.code === "ai_unavailable") {
                    setAiUnavailable(true);
                  }
                  return [
                    ...prev.slice(0, -1),
                    {
                      ...currentAssistant,
                      isStreaming: false,
                      error: event.data.message,
                    },
                  ];

                case "done":
                  // Refresh credits on completion
                  aiClient
                    .getCredits()
                    .then(setCredits)
                    .catch(() => null);
                  return [...prev.slice(0, -1), { ...currentAssistant, isStreaming: false }];

                default:
                  return prev;
              }
            });
          },
          onError: (err) => {
            setMessages((prev) => {
              const last = prev[prev.length - 1];
              if (last && last.role === "assistant") {
                return [
                  ...prev.slice(0, -1),
                  {
                    ...last,
                    isStreaming: false,
                    error: err.message || "Network stream disconnected. Partial response retained.",
                  },
                ];
              }
              return prev;
            });
            setIsStreaming(false);
          },
          onDone: () => {
            setIsStreaming(false);
            setIsStreamingStore(false);
            void loadThreads();
          },
        },
        controller.signal,
        activeContext,
      );
    } catch (err) {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === "assistant") {
          return [
            ...prev.slice(0, -1),
            {
              ...last,
              isStreaming: false,
              error: err instanceof Error ? err.message : "Failed to generate answer",
            },
          ];
        }
        return prev;
      });
      setIsStreaming(false);
      setIsStreamingStore(false);
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleRetryLast = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMsg) {
      void handleSendMessage(lastUserMsg.content);
    }
  };

  // Permission Gating: ai.agent.use
  if (!canUseChat) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/80 bg-card p-12 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Icons.Shield className="size-7" />
        </div>
        <h2 className="font-semibold text-lg tracking-tight">AI Chat Unavailable</h2>
        <p className="mt-1 max-w-md text-muted-foreground text-sm">
          Your account does not possess the required permission (
          <code className="font-mono text-foreground text-xs">ai.agent.use</code>) to access the conversational AI
          agent.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex h-[calc(100vh-14rem)] min-h-[580px] w-full gap-4", className)}>
      {/* Thread List Sidebar (Desktop and toggleable on mobile) */}
      {!embedded && (
        <div className="hidden h-full lg:flex">
          <ChatThreadList
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={(id) => setActiveThreadId(id)}
            onNewThread={handleNewThread}
            onRefreshThreads={loadThreads}
            loading={threadsLoading}
          />
        </div>
      )}

      {/* Main Chat Conversation View */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs">
        {/* Chat Header Bar */}
        <div className="z-10 flex items-center justify-between border-border/70 border-b bg-card/90 px-4 py-2.5 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-2">
            {!embedded && (
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setShowMobileSidebar(!showMobileSidebar)}
                className="mr-1 text-muted-foreground lg:hidden"
              >
                <Icons.SidebarLeft className="size-4" />
                <span className="sr-only">Toggle conversations</span>
              </Button>
            )}

            <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icons.Sparkles className="size-4" />
            </div>

            <div className="min-w-0">
              <h2 className="truncate font-semibold text-xs sm:text-sm">
                {threads.find((t) => t.id === activeThreadId)?.title || "AI Knowledge Assistant"}
              </h2>
              <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <span className="inline-block size-1.5 rounded-full bg-emerald-500" />
                Cortex Agent Active
              </span>
            </div>
          </div>

          {/* Credits indicator & new button */}
          <div className="flex shrink-0 items-center gap-2">
            {credits && (
              <div className="hidden items-center gap-1.5 rounded-full bg-muted/60 px-2.5 py-1 font-medium text-[11px] text-muted-foreground sm:flex">
                <Icons.Flash className="size-3 text-primary" />
                <span>{credits.balance.toLocaleString()} credits</span>
              </div>
            )}

            {!embedded && (
              <Button size="xs" variant="outline" onClick={handleNewThread} className="h-7 gap-1 px-2 text-xs">
                <Icons.Plus className="size-3" />
                <span className="hidden sm:inline">New Chat</span>
              </Button>
            )}
          </div>
        </div>

        {/* Out of Credits / AI Unavailable Alert Banner */}
        {isOutOfCredits && (
          <div className="flex items-center justify-center gap-2 border-destructive/20 border-b bg-destructive/15 p-2 text-destructive text-xs">
            <Icons.AlertCircle className="size-4 shrink-0" />
            <span>AI credits balance exhausted. Please contact support or upgrade credits limit.</span>
          </div>
        )}

        {aiUnavailable && (
          <div className="flex items-center justify-between border-amber-500/20 border-b bg-amber-500/15 p-2 px-4 text-amber-700 text-xs dark:text-amber-300">
            <div className="flex items-center gap-2">
              <Icons.AlertCircle className="size-4 shrink-0" />
              <span>AI model service is temporarily unreachable.</span>
            </div>
            <Button size="xs" variant="outline" onClick={handleRetryLast} className="h-6 text-[11px]">
              Retry
            </Button>
          </div>
        )}

        {/* Message Scroll View */}
        <div className="relative min-h-0 flex-1">
          <ChatMessageList
            messages={messages}
            onRetry={handleRetryLast}
            onSelectPrompt={handleSendMessage}
            onApprovalResolved={() => {
              // Reload messages to update approval state
              if (activeThreadId) {
                void aiClient.getMessages(activeThreadId).then((res) => {
                  setMessages(res.map((m) => ({ ...m, citations: m.citations || [] })));
                });
              }
            }}
          />
        </div>

        {/* Composer Bar */}
        <div className="border-border/70 border-t bg-card/80 p-3 backdrop-blur-sm sm:p-4">
          <ChatComposer
            onSendMessage={handleSendMessage}
            onStopGeneration={handleStopGeneration}
            isStreaming={isStreaming}
            disabled={isOutOfCredits}
          />
        </div>
      </div>
    </div>
  );
}
