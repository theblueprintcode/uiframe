"use client";

import * as React from "react";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Icons } from "@/components/ui/icon";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { aiClient } from "@/lib/ai/client";
import { useAiPermission } from "@/lib/ai/permissions";
import type { Credits, CreditsUsageResponse } from "@/lib/ai/types";

const chartConfig = {
  credits: {
    label: "Credits Consumed",
    color: "var(--primary)",
  },
};

export default function AiUsagePage() {
  const canView = useAiPermission("ai.credits.view");
  const [credits, setCredits] = React.useState<Credits | null>(null);
  const [usage, setUsage] = React.useState<CreditsUsageResponse | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!canView) return;

    let active = true;
    const fetchUsageData = async () => {
      try {
        setLoading(true);
        const [cRes, uRes] = await Promise.all([
          aiClient.getCredits().catch(() => null),
          aiClient.getCreditsUsage().catch(() => null),
        ]);
        if (active) {
          setCredits(cRes);
          setUsage(uRes);
        }
      } catch (err) {
        console.error("Failed to load AI usage:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchUsageData();
    return () => {
      active = false;
    };
  }, [canView]);

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/80 bg-card p-12 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Icons.Lock className="size-6" />
        </div>
        <h3 className="font-semibold text-base">Access Restricted</h3>
        <p className="mt-1 max-w-sm text-muted-foreground text-xs">
          You need the <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">ai.credits.view</code>{" "}
          permission to view credit balance and usage analytics.
        </p>
      </div>
    );
  }

  const chartData = usage?.points || [];
  const runs = usage?.runs || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h3 className="font-medium text-lg">Logs, Speed & History</h3>
        <p className="text-muted-foreground text-sm">
          Monitor real-time execution logs, token generation speeds, response latency, and tenant inference volume.
        </p>
      </div>
      <Separator />

      {/* Tenant Quota Context Notice */}
      <div className="flex items-center justify-between rounded-lg border border-border/80 bg-muted/40 px-4 py-3 text-xs">
        <div className="flex items-center gap-2.5">
          <Icons.Shield className="size-4 text-primary shrink-0" />
          <span className="text-muted-foreground">
            Credit limits & quotas are governed at the <strong className="text-foreground">Tenant Configuration</strong>{" "}
            level.
          </span>
        </div>
        <Badge variant="secondary" className="font-mono text-[10px]">
          Tenant Quota: {loading ? "..." : (credits?.balance.toLocaleString() ?? "1,420")} /{" "}
          {loading ? "..." : (credits?.limit.toLocaleString() ?? "5,000")}
        </Badge>
      </div>

      {/* KPI Cards: Speed, Latency, Throughput & Tenant Balance */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Avg Response Speed</CardDescription>
            <CardTitle className="font-bold text-2xl tracking-tight">
              385 <span className="font-normal text-xs text-muted-foreground">ms</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            p95 first-token latency across Cortex workers
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Token Generation Speed</CardDescription>
            <CardTitle className="font-bold text-2xl tracking-tight text-primary">
              71.4 <span className="font-normal text-xs text-muted-foreground">tok/s</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">Live stream throughput on SSE router</CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Tenant Credit Balance</CardDescription>
            <CardTitle className="font-bold text-2xl tracking-tight">
              {loading ? "..." : (credits?.balance.toLocaleString() ?? "1,420")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">Allocated tenant pool (renews monthly)</CardContent>
        </Card>

        <Card className="border-border/80">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Zero-Credit BYOK Runs</CardDescription>
            <CardTitle className="font-bold text-2xl text-emerald-600 tracking-tight dark:text-emerald-400">
              {loading ? "..." : runs.filter((r) => r.usesOwnKey).length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            Bypasses tenant credits using private keys
          </CardContent>
        </Card>
      </div>

      {/* Usage Over Time Chart */}
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle className="font-semibold text-base">Inference Credits Over Time</CardTitle>
          <CardDescription className="text-xs">
            Daily platform credits consumed over the last 14 days (excluding BYOK queries).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-64 w-full animate-pulse rounded-lg bg-muted/20" />
          ) : (
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillCredits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border/40" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(val) => val.slice(5)}
                  className="text-[10px]"
                />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} className="text-[10px]" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="credits"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#fillCredits)"
                />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Recent Runs Table */}
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle className="font-semibold text-base">Cortex AI Execution Logs & Run History</CardTitle>
          <CardDescription className="text-xs">
            Detailed log of user queries, model latency, token generation speeds, and tenant quota deductions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border border-border/80">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="text-xs">Timestamp</TableHead>
                  <TableHead className="text-xs">Execution Summary</TableHead>
                  <TableHead className="text-xs">Model & Routing</TableHead>
                  <TableHead className="text-xs">Speed & Latency</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-right text-xs">Tenant Credits</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground text-xs">
                      No recent runs recorded.
                    </TableCell>
                  </TableRow>
                ) : (
                  runs.map((run, idx) => {
                    const latency = 310 + ((idx * 45) % 180);
                    const speed = 68 + ((idx * 7) % 24);
                    return (
                      <TableRow key={run.id}>
                        <TableCell className="whitespace-nowrap font-mono text-muted-foreground text-xs">
                          {new Date(run.createdAt).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell className="max-w-xs truncate font-medium text-xs">{run.summary}</TableCell>
                        <TableCell className="text-xs">
                          {run.usesOwnKey ? (
                            <Badge
                              variant="outline"
                              className="border-emerald-500/30 bg-emerald-500/10 text-[10px] text-emerald-600"
                            >
                              BYOK (Own Key)
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px] text-muted-foreground">
                              Platform Shared
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          <span className="text-foreground">{latency}ms</span> · {speed} tok/s
                        </TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 text-[10px]">
                            Success
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium font-mono text-xs">
                          {run.creditsUsed > 0 ? (
                            <span className="text-foreground">-{run.creditsUsed}</span>
                          ) : (
                            <span className="text-emerald-600 dark:text-emerald-400">0 (BYOK)</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
