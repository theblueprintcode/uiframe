"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icon";
import { Separator } from "@/components/ui/separator";
import { useAiPermission } from "@/lib/ai/permissions";

export default function AiAgentsPage() {
  const canUseAgent = useAiPermission("ai.agent.use");

  if (!canUseAgent) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/80 bg-card p-12 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Icons.Lock className="size-6" />
        </div>
        <h3 className="font-semibold text-base">Access Restricted</h3>
        <p className="mt-1 max-w-sm text-muted-foreground text-xs">
          You need the <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">ai.agent.use</code>{" "}
          permission to view the autonomous agents and tools registry.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-medium text-lg">Agents</h3>
          <p className="text-muted-foreground text-sm">
            Autonomous multi-step agents, scheduled tasks, and integrations with external operational systems.
          </p>
        </div>
        <Badge variant="outline" className="w-fit gap-1 border-primary/30 text-primary text-xs">
          <Icons.Sparkles className="size-3" /> Coming Soon
        </Badge>
      </div>
      <Separator />

      {/* Honest Empty State */}
      <Card className="border-2 border-border/80 border-dashed bg-muted/10">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-xs">
            <Icons.Layers className="size-7" />
          </div>
          <h2 className="font-semibold text-lg tracking-tight">Agent Capabilities In Development</h2>
          <p className="mt-1.5 max-w-md text-muted-foreground text-xs leading-relaxed">
            The autonomous multi-agent execution runtime and tool ecosystem is currently under development in the Cortex
            engine. Once ready, custom tools, scheduled playbooks, and background workers will be configurable here.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">Tool Sandboxing</span>
            <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">Web Search Integration</span>
            <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">Scheduled Workflows</span>
            <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">Fine-Grained Permissions</span>
          </div>

          <div className="mt-8">
            <Button variant="outline" size="sm" asChild className="text-xs">
              <a href="/dashboard/ai/chat">Return to AI Assistant</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
