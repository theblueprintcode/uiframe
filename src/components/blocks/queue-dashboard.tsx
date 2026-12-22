"use client";

import { useCallback, useEffect, useState } from "react";

import { Pause, Play, RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAiPageContext } from "@/lib/ai/context";
import {
  clearLaneHistory,
  getJobs,
  getLanes,
  getQueueOverview,
  JOB_STATES,
  type JobState,
  type JobSummary,
  type LaneSnapshot,
  type QueueOverview,
  removeJob,
  retryAllFailed,
  retryJob,
  setLanePaused,
} from "@/lib/api/queues";

const REFRESH_MS = 4000;

const STATE_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  completed: "secondary",
  failed: "destructive",
};

const formatTime = (value: number | null) => (value ? new Date(value).toLocaleTimeString() : "—");

export function QueueDashboard() {
  const [overview, setOverview] = useState<QueueOverview | null>(null);
  const [lanes, setLanes] = useState<LaneSnapshot[]>([]);
  const [selectedLane, setSelectedLane] = useState<string>("main");
  const [state, setState] = useState<JobState>("active");
  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useAiPageContext({
    page: "queues",
    title: "Queue Dashboard",
    entity: { type: "lane", id: selectedLane, name: selectedLane },
    filters: { jobState: state, totalLanes: lanes.length },
    selection: jobs.slice(0, 1).map((j) => ({ id: j.id, label: j.name })),
  });

  const refresh = useCallback(async () => {
    try {
      const [nextOverview, nextLanes] = await Promise.all([getQueueOverview(), getLanes()]);
      setOverview(nextOverview);
      setLanes(nextLanes);
      setError(null);

      // Follow the lane list if the selected one disappeared from settings.
      const lane = nextLanes.some((candidate) => candidate.key === selectedLane)
        ? selectedLane
        : (nextLanes[0]?.key ?? "main");
      if (lane !== selectedLane) setSelectedLane(lane);

      setJobs(await getJobs(lane, state));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [selectedLane, state]);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const act = async (label: string, action: () => Promise<unknown>) => {
    try {
      await action();
      toast.success(label);
      await refresh();
    } catch (e) {
      toast.error(`${label} failed: ${(e as Error).message}`);
    }
  };

  const lane = lanes.find((candidate) => candidate.key === selectedLane);

  if (loading) {
    return <div className="text-muted-foreground text-sm">Loading queue…</div>;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-destructive text-sm">
          Queue unreachable: {error}
        </div>
      )}

      {overview && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="font-medium text-muted-foreground text-xs">Lanes</CardTitle>
            </CardHeader>
            <CardContent className="font-semibold text-2xl">{overview.lanes}</CardContent>
          </Card>
          {JOB_STATES.map((jobState) => (
            <Card key={jobState}>
              <CardHeader className="pb-2">
                <CardTitle className="font-medium text-muted-foreground text-xs capitalize">{jobState}</CardTitle>
              </CardHeader>
              <CardContent className="font-semibold text-2xl">{overview.totals[jobState] ?? 0}</CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Lanes</CardTitle>
          <Button size="sm" variant="outline" onClick={() => void refresh()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {lanes.map((row) => (
            <button
              type="button"
              key={row.key}
              onClick={() => setSelectedLane(row.key)}
              className={`flex w-full items-center justify-between gap-4 rounded-md border p-3 text-left transition-colors ${
                row.key === selectedLane ? "border-primary bg-muted/60" : "hover:bg-muted/40"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium text-sm">{row.name}</span>
                  <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{row.key}</code>
                  {row.paused && <Badge variant="secondary">Paused</Badge>}
                </div>
                <p className="mt-0.5 text-muted-foreground text-xs">
                  Concurrency {row.concurrency}
                  {row.rateLimitMax > 0 ? ` · ${row.rateLimitMax} per ${row.rateLimitDurationMs}ms` : ""}
                  {" · "}
                  {row.counts.active ?? 0} active, {row.counts.waiting ?? 0} waiting, {row.counts.failed ?? 0} failed
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    void act(row.paused ? "Lane resumed" : "Lane paused", () => setLanePaused(row.key, !row.paused));
                  }}
                >
                  {row.paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  <span className="sr-only">
                    {row.paused ? "Resume" : "Pause"} {row.name}
                  </span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    void act("Failed jobs requeued", () => retryAllFailed(row.key));
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="sr-only">Retry failed jobs on {row.name}</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    void act("History cleared", () => clearLaneHistory(row.key));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Clear history on {row.name}</span>
                </Button>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="space-y-3">
          <CardTitle className="text-base">Jobs — {lane?.name ?? selectedLane}</CardTitle>
          <Tabs value={state} onValueChange={(value) => setState(value as JobState)}>
            <TabsList>
              {JOB_STATES.map((jobState) => (
                <TabsTrigger key={jobState} value={jobState} className="capitalize">
                  {jobState}
                  {lane ? ` (${lane.counts[jobState] ?? 0})` : ""}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {jobs.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground text-sm">No {state} jobs on this lane.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Job</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Attempts</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Finished</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-mono text-xs">{job.id}</TableCell>
                      <TableCell>
                        <div className="font-medium text-sm">{job.name}</div>
                        {job.failedReason && (
                          <div className="max-w-sm truncate text-destructive text-xs">{job.failedReason}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATE_VARIANT[job.state] ?? "outline"}>{job.state}</Badge>
                      </TableCell>
                      <TableCell>{job.attemptsMade}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{formatTime(job.createdAt)}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{formatTime(job.finishedAt)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => void act("Job requeued", () => retryJob(job.lane, job.id))}
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span className="sr-only">Retry job {job.id}</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => void act("Job removed", () => removeJob(job.lane, job.id))}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove job {job.id}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {overview && overview.handlers.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Registered job handlers</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {overview.handlers.map((handler) => (
              <code key={handler} className="rounded bg-muted px-2 py-1 text-xs">
                {handler}
              </code>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
