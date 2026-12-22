import z from "zod";

export const SourceStatusSchema = z.enum(["queued", "processing", "ready", "failed"]);
export type SourceStatus = z.infer<typeof SourceStatusSchema>;

export const ScopeSchema = z.enum(["platform", "tenant"]);
export type Scope = z.infer<typeof ScopeSchema>;

export const SourceTypeSchema = z.enum(["pdf", "docx", "xlsx", "csv", "txt", "md", "note"]);
export type SourceType = z.infer<typeof SourceTypeSchema>;

export const CollectionSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  sourceCount: z.number().int().nonnegative(),
  scope: ScopeSchema,
  createdAt: z.string(),
});
export type Collection = z.infer<typeof CollectionSchema>;

export const SourceSchema = z.object({
  id: z.string(),
  collectionId: z.string(),
  name: z.string().min(1),
  type: SourceTypeSchema,
  sizeBytes: z.number().nonnegative(),
  status: SourceStatusSchema,
  error: z.string().optional(),
  scope: ScopeSchema,
  allowedRoles: z.array(z.string()),
  createdAt: z.string(),
});
export type Source = z.infer<typeof SourceSchema>;

export const PaginatedSourcesSchema = z.object({
  items: z.array(SourceSchema),
  total: z.number().int().nonnegative(),
});
export type PaginatedSources = z.infer<typeof PaginatedSourcesSchema>;

export const CitationSchema = z.object({
  sourceId: z.string(),
  sourceName: z.string(),
  scope: ScopeSchema,
  chunkId: z.string(),
  snippet: z.string(),
  page: z.number().optional(),
});
export type Citation = z.infer<typeof CitationSchema>;

export const ChatThreadSchema = z.object({
  id: z.string(),
  title: z.string(),
  updatedAt: z.string(),
});
export type ChatThread = z.infer<typeof ChatThreadSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  threadId: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  citations: z.array(CitationSchema).default([]),
  createdAt: z.string(),
  pageContext: z.record(z.string(), z.unknown()).optional(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const CreditsSchema = z.object({
  balance: z.number(),
  limit: z.number(),
});
export type Credits = z.infer<typeof CreditsSchema>;

// SSE Event Payloads
export const SSERunDataSchema = z.object({
  runId: z.string(),
  messageId: z.string(),
});
export type SSERunData = z.infer<typeof SSERunDataSchema>;

export const SSETokenDataSchema = z.object({
  text: z.string(),
});
export type SSETokenData = z.infer<typeof SSETokenDataSchema>;

export const SSEToolCallDataSchema = z.object({
  callId: z.string(),
  name: z.string(),
  label: z.string(),
});
export type SSEToolCallData = z.infer<typeof SSEToolCallDataSchema>;

export const SSEToolResultDataSchema = z.object({
  callId: z.string(),
  ok: z.boolean(),
  summary: z.string(),
});
export type SSEToolResultData = z.infer<typeof SSEToolResultDataSchema>;

export const SSEApprovalRequiredDataSchema = z.object({
  runId: z.string(),
  action: z.string(),
  description: z.string(),
});
export type SSEApprovalRequiredData = z.infer<typeof SSEApprovalRequiredDataSchema>;

export const SSEErrorDataSchema = z.object({
  code: z.enum(["out_of_credits", "ai_unavailable", "forbidden", "internal"]),
  message: z.string(),
});
export type SSEErrorData = z.infer<typeof SSEErrorDataSchema>;

export const SSEDoneDataSchema = z.object({
  creditsUsed: z.number(),
  usesOwnKey: z.boolean().default(false),
});
export type SSEDoneData = z.infer<typeof SSEDoneDataSchema>;

// Unified SSE event type for stream consumers
export type SSEEvent =
  | { event: "run"; data: SSERunData }
  | { event: "token"; data: SSETokenData }
  | { event: "citation"; data: Citation }
  | { event: "tool_call"; data: SSEToolCallData }
  | { event: "tool_result"; data: SSEToolResultData }
  | { event: "approval_required"; data: SSEApprovalRequiredData }
  | { event: "error"; data: SSEErrorData }
  | { event: "done"; data: SSEDoneData };

// UI-enriched Chat Message representation
export interface ToolActivityItem {
  callId: string;
  name: string;
  label: string;
  status: "running" | "done" | "failed";
  summary?: string;
}

export interface ApprovalActionItem {
  runId: string;
  action: string;
  description: string;
  status: "pending" | "approved" | "rejected";
}

export interface ExtendedChatMessage extends ChatMessage {
  toolCalls?: ToolActivityItem[];
  approval?: ApprovalActionItem;
  isStreaming?: boolean;
  error?: string;
  pageContext?: Record<string, unknown>;
}

// -------------------------------------------------------------
// Phase 2: Settings, Models, Providers & Credits Usage Contracts
// -------------------------------------------------------------

export const LauncherPlacementSchema = z.enum(["header", "floating", "off"]);
export type LauncherPlacement = z.infer<typeof LauncherPlacementSchema>;

export const AiSettingsSchema = z.object({
  assistantEnabled: z.boolean(),
  defaultLauncher: LauncherPlacementSchema,
  scope: ScopeSchema,
});
export type AiSettings = z.infer<typeof AiSettingsSchema>;

export const UpdateAiSettingsBodySchema = z.object({
  assistantEnabled: z.boolean().optional(),
  defaultLauncher: LauncherPlacementSchema.optional(),
});
export type UpdateAiSettingsBody = z.infer<typeof UpdateAiSettingsBodySchema>;

export const ProviderIdSchema = z.enum(["anthropic", "openai", "google", "openai_compatible"]);
export type ProviderId = z.infer<typeof ProviderIdSchema>;

export const ProviderModelsSchema = z.object({
  id: ProviderIdSchema,
  chatModels: z.array(z.string()),
  embeddingModels: z.array(z.string()),
});
export type ProviderModels = z.infer<typeof ProviderModelsSchema>;

export const AiModelsResponseSchema = z.object({
  providers: z.array(ProviderModelsSchema),
});
export type AiModelsResponse = z.infer<typeof AiModelsResponseSchema>;

export const ProviderStatusSchema = z.enum(["not_configured", "configured", "invalid"]);
export type ProviderStatus = z.infer<typeof ProviderStatusSchema>;

export const AiProviderSchema = z.object({
  id: ProviderIdSchema,
  status: ProviderStatusSchema,
  keyLast4: z.string().optional(),
  baseUrl: z.string().optional(),
  chatModel: z.string().optional(),
  embeddingModel: z.string().optional(),
});
export type AiProvider = z.infer<typeof AiProviderSchema>;

export const UpdateAiProviderBodySchema = z.object({
  apiKey: z.string().optional(),
  baseUrl: z.string().optional(),
  chatModel: z.string().optional(),
  embeddingModel: z.string().optional(),
});
export type UpdateAiProviderBody = z.infer<typeof UpdateAiProviderBodySchema>;

export const TestProviderResponseSchema = z.object({
  ok: z.boolean(),
  message: z.string().optional(),
});
export type TestProviderResponse = z.infer<typeof TestProviderResponseSchema>;

export const UsagePointSchema = z.object({
  date: z.string(),
  credits: z.number(),
});
export type UsagePoint = z.infer<typeof UsagePointSchema>;

export const UsageRunSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  creditsUsed: z.number(),
  usesOwnKey: z.boolean(),
  summary: z.string(),
});
export type UsageRun = z.infer<typeof UsageRunSchema>;

export const CreditsUsageResponseSchema = z.object({
  points: z.array(UsagePointSchema),
  runs: z.array(UsageRunSchema),
});
export type CreditsUsageResponse = z.infer<typeof CreditsUsageResponseSchema>;
