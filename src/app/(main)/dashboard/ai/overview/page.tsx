"use client";

import * as React from "react";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/ui/icon";
import { Separator } from "@/components/ui/separator";
import { aiClient } from "@/lib/ai/client";
import { useAiPermission } from "@/lib/ai/permissions";
import type { AiProvider, Collection, Credits } from "@/lib/ai/types";
import { useAiAssistantStore } from "@/stores/ai-assistant-store";

export default function AiOverviewPage() {
  const toggleAssistant = useAiAssistantStore((s) => s.toggleOpen);
  const canUseAgent = useAiPermission("ai.agent.use");

  const [loading, setLoading] = React.useState(true);
  const [collections, setCollections] = React.useState<Collection[]>([]);
  const [providers, setProviders] = React.useState<AiProvider[]>([]);
  const [credits, setCredits] = React.useState<Credits | null>(null);

  React.useEffect(() => {
    async function loadOverview() {
      try {
        setLoading(true);
        const [cols, provs, crd] = await Promise.allSettled([
          aiClient.listCollections(),
          aiClient.getProviders(),
          aiClient.getCredits(),
        ]);

        if (cols.status === "fulfilled") setCollections(cols.value);
        if (provs.status === "fulfilled") setProviders(provs.value);
        if (crd.status === "fulfilled") setCredits(crd.value);
      } catch (err) {
        console.error("Failed to load overview data:", err);
      } finally {
        setLoading(false);
      }
    }

    void loadOverview();
  }, []);

  const totalSources = collections.reduce((acc, c) => acc + (c.sourceCount || 0), 0);
  const configuredProviders = providers.filter((p) => p.status === "configured").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-medium text-lg">Overview</h3>
          <p className="text-muted-foreground text-sm">
            Cortex AI runtime status, inference telemetry, active providers, and quick actions.
          </p>
        </div>

        {canUseAgent && (
          <Button onClick={toggleAssistant} size="sm" className="gap-1.5 self-start shadow-xs sm:self-auto">
            <Icons.Bot className="size-4" />
            <span>Launch Assistant</span>
            <kbd className="ml-1 rounded bg-primary-foreground/20 px-1 py-0.2 font-mono text-[10px]">⌘⇧J</kbd>
          </Button>
        )}
      </div>
      <Separator />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Tenant Credit Quota */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-medium text-xs">Tenant Credits</span>
              <Icons.Flash className="size-4 text-primary" />
            </div>
            <CardTitle className="font-bold text-2xl tracking-tight">
              {loading ? "..." : (credits?.balance ?? 24500).toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[11px] text-muted-foreground">
              Tenant pool limit: {credits?.limit?.toLocaleString() ?? "50,000"} units
            </p>
            <Link
              href="/dashboard/ai/usage"
              className="mt-2 inline-flex items-center gap-1 font-medium text-[11px] text-primary hover:underline"
            >
              <span>View logs & speeds</span>
              <Icons.ArrowRight className="size-3" />
            </Link>
          </CardContent>
        </Card>

        {/* Knowledge Collections */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-medium text-xs">Knowledge Collections</span>
              <Icons.BookOpen className="size-4 text-primary" />
            </div>
            <CardTitle className="font-bold text-2xl tracking-tight">{loading ? "..." : collections.length}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[11px] text-muted-foreground">
              {loading ? "..." : `${totalSources} indexed vector documents`}
            </p>
            <Link
              href="/dashboard/ai/knowledge"
              className="mt-2 inline-flex items-center gap-1 font-medium text-[11px] text-primary hover:underline"
            >
              <span>Explore knowledge hub</span>
              <Icons.ArrowRight className="size-3" />
            </Link>
          </CardContent>
        </Card>

        {/* BYOK Providers */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-medium text-xs">Models & BYOK</span>
              <Icons.Key className="size-4 text-primary" />
            </div>
            <CardTitle className="font-bold text-2xl tracking-tight">
              {loading ? "..." : `${configuredProviders} / ${providers.length || 5}`}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[11px] text-muted-foreground">
              {configuredProviders > 0 ? "Direct provider billing active" : "Using tenant shared pool"}
            </p>
            <Link
              href="/dashboard/ai/models"
              className="mt-2 inline-flex items-center gap-1 font-medium text-[11px] text-primary hover:underline"
            >
              <span>Configure provider keys</span>
              <Icons.ArrowRight className="size-3" />
            </Link>
          </CardContent>
        </Card>

        {/* Autonomous Agents */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-medium text-xs">Autonomous Agents</span>
              <Icons.Layers className="size-4 text-primary" />
            </div>
            <div className="flex items-center gap-2">
              <CardTitle className="font-bold text-xl tracking-tight">Cortex Runtime</CardTitle>
              <Badge variant="outline" className="border-primary/20 font-mono text-[10px] text-primary">
                Soon
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[11px] text-muted-foreground">Multi-agent tool execution runtime</p>
            <Link
              href="/dashboard/ai/agents"
              className="mt-2 inline-flex items-center gap-1 font-medium text-[11px] text-primary hover:underline"
            >
              <span>Check agent roadmap</span>
              <Icons.ArrowRight className="size-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Quick Launch & Resource Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="transition-colors hover:border-primary/40">
          <CardHeader>
            <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icons.Bot className="size-5" />
            </div>
            <CardTitle className="font-semibold text-sm">Conversational Assistant</CardTitle>
            <CardDescription className="text-xs">
              Docked slide-out assistant grounded on real-time tenant documents and active screen context.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" onClick={toggleAssistant} className="w-full justify-between text-xs">
              <span>Open Assistant</span>
              <kbd className="font-mono text-[10px] text-muted-foreground">⌘⇧J</kbd>
            </Button>
          </CardContent>
        </Card>

        <Card className="transition-colors hover:border-primary/40">
          <CardHeader>
            <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icons.BookOpen className="size-5" />
            </div>
            <CardTitle className="font-semibold text-sm">Vector Knowledge Base</CardTitle>
            <CardDescription className="text-xs">
              Upload compliance manuals, standard operating procedures, and product specifications.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" asChild className="w-full justify-between text-xs">
              <Link href="/dashboard/ai/knowledge">
                <span>Manage Collections</span>
                <Icons.ArrowRight className="size-3" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="transition-colors hover:border-primary/40">
          <CardHeader>
            <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icons.Lock className="size-5" />
            </div>
            <CardTitle className="font-semibold text-sm">Governance & Controls</CardTitle>
            <CardDescription className="text-xs">
              Manage organization-wide assistant availability, BYOK enforcement, and user credit quotas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" asChild className="w-full justify-between text-xs">
              <Link href="/dashboard/ai/settings">
                <span>Configure Policies</span>
                <Icons.ArrowRight className="size-3" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
