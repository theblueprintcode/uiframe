import { api } from "@/lib/api";

/** Job states the engine can list. Mirrors JOB_STATES in the engine. */
export const JOB_STATES = ["waiting", "active", "completed", "failed", "delayed", "prioritized"] as const;

export type JobState = (typeof JOB_STATES)[number];

export type JobCounts = Record<JobState, number>;

export interface LaneSnapshot {
  key: string;
  name: string;
  group: string | null;
  concurrency: number;
  rateLimitMax: number;
  rateLimitDurationMs: number;
  paused: boolean;
  counts: JobCounts;
}

export interface QueueOverview {
  totals: JobCounts;
  lanes: number;
  handlers: string[];
}

export interface JobSummary {
  id: string;
  name: string;
  lane: string;
  group: string | null;
  state: string;
  data: unknown;
  attemptsMade: number;
  progress: number | object;
  failedReason: string | null;
  createdAt: number | null;
  processedAt: number | null;
  finishedAt: number | null;
}

export interface QueueSettings {
  id: number;
  keyPrefix: string;
  mainConcurrency: number;
  defaultGroupConcurrency: number;
  maxAttempts: number;
  backoffType: "fixed" | "exponential";
  backoffDelayMs: number;
  removeOnCompleteCount: number;
  removeOnFailCount: number;
  rateLimitMax: number;
  rateLimitDurationMs: number;
  paused: boolean;
  mainPaused: boolean;
  updatedAt: string;
}

export interface QueueGroup {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  concurrency: number | null;
  rateLimitMax: number | null;
  rateLimitDurationMs: number | null;
  paused: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Monitoring ────────────────────────────────────────────────────────────────

export const getQueueOverview = async (): Promise<QueueOverview> => (await api.get("/queues/overview")).data;

export const getLanes = async (): Promise<LaneSnapshot[]> => (await api.get("/queues/lanes")).data;

export const getJobs = async (lane: string, state: JobState, start = 0, limit = 50): Promise<JobSummary[]> =>
  (await api.get("/queues/jobs", { params: { lane, state, start, limit } })).data;

export const retryJob = async (lane: string, id: string): Promise<JobSummary> =>
  (await api.post(`/queues/jobs/${lane}/${id}/retry`)).data;

export const removeJob = async (lane: string, id: string): Promise<void> => {
  await api.delete(`/queues/jobs/${lane}/${id}`);
};

export const retryAllFailed = async (lane: string): Promise<{ retried: number }> =>
  (await api.post(`/queues/lanes/${lane}/retry-failed`)).data;

export const clearLaneHistory = async (lane: string): Promise<void> => {
  await api.post(`/queues/lanes/${lane}/clear-history`);
};

export const setLanePaused = async (lane: string, paused: boolean): Promise<void> => {
  await api.post(`/queues/lanes/${lane}/${paused ? "pause" : "resume"}`);
};

// ── Settings ──────────────────────────────────────────────────────────────────

export const getQueueSettings = async (): Promise<QueueSettings> => (await api.get("/queue-settings")).data;

export const updateQueueSettings = async (patch: Partial<QueueSettings>): Promise<QueueSettings> =>
  (await api.patch("/queue-settings", patch)).data;

export const getQueueGroups = async (): Promise<QueueGroup[]> => (await api.get("/queue-settings/groups")).data;

export const createQueueGroup = async (body: Partial<QueueGroup>): Promise<QueueGroup> =>
  (await api.post("/queue-settings/groups", body)).data;

export const updateQueueGroup = async (id: string, patch: Partial<QueueGroup>): Promise<QueueGroup> =>
  (await api.patch(`/queue-settings/groups/${id}`, patch)).data;

export const deleteQueueGroup = async (id: string): Promise<void> => {
  await api.delete(`/queue-settings/groups/${id}`);
};
