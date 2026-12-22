import { createParser } from "eventsource-parser";
import z from "zod";

import { useAuthStore } from "@/stores/auth-store";

import { mockAiStore, simulateMockChatStream } from "./mock";
import {
  type AiModelsResponse,
  AiModelsResponseSchema,
  type AiProvider,
  AiProviderSchema,
  type AiSettings,
  AiSettingsSchema,
  type ChatMessage,
  ChatMessageSchema,
  type ChatThread,
  ChatThreadSchema,
  CitationSchema,
  type Collection,
  CollectionSchema,
  type Credits,
  CreditsSchema,
  type CreditsUsageResponse,
  CreditsUsageResponseSchema,
  type PaginatedSources,
  PaginatedSourcesSchema,
  type ProviderId,
  type Source,
  SourceSchema,
  type SourceStatus,
  type SourceType,
  SSEApprovalRequiredDataSchema,
  SSEDoneDataSchema,
  SSEErrorDataSchema,
  type SSEEvent,
  SSERunDataSchema,
  SSETokenDataSchema,
  SSEToolCallDataSchema,
  SSEToolResultDataSchema,
  type TestProviderResponse,
  TestProviderResponseSchema,
  type UpdateAiProviderBody,
  type UpdateAiSettingsBody,
} from "./types";

const CORTEX_URL = (process.env.NEXT_PUBLIC_CORTEX_URL || "").replace(/\/+$/, "");

/**
 * Determine if mock mode is active.
 * Defaults to true if NEXT_PUBLIC_AI_MOCK="true" or if NEXT_PUBLIC_CORTEX_URL is not set.
 */
export function isMockMode(): boolean {
  if (process.env.NEXT_PUBLIC_AI_MOCK === "true") return true;
  if (!CORTEX_URL) return true;
  return false;
}

/**
 * Standard HTTP error with optional server code
 */
export class AiApiError extends Error {
  code?: string;
  status: number;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "AiApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Internal authenticated fetch runner with Bearer auth and token refresh
 */
async function aiFetch<T>(path: string, init: RequestInit = {}, schema?: { parse: (val: unknown) => T }): Promise<T> {
  const token = useAuthStore.getState().accessToken;

  const makeCall = async (bearer: string | null) => {
    const headers = new Headers(init.headers);
    if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (bearer) {
      headers.set("Authorization", `Bearer ${bearer}`);
    }

    return fetch(`${CORTEX_URL}${path}`, {
      ...init,
      headers,
    });
  };

  let response = await makeCall(token);

  if (response.status === 401) {
    const refreshed = await useAuthStore.getState().refresh();
    if (refreshed) {
      response = await makeCall(useAuthStore.getState().accessToken);
    } else {
      useAuthStore.getState().logout();
      throw new AiApiError("Unauthorized session. Please log in again.", 401, "unauthorized");
    }
  }

  if (!response.ok) {
    let code: string | undefined;
    let message = `Request failed with status ${response.status}`;
    try {
      const errorJson = (await response.json()) as { code?: string; message?: string };
      if (errorJson.code) code = errorJson.code;
      if (errorJson.message) message = errorJson.message;
    } catch {
      const text = await response.text().catch(() => "");
      if (text) message = text;
    }
    throw new AiApiError(message, response.status, code);
  }

  if (response.status === 204) {
    return undefined as unknown as T;
  }

  const data = (await response.json()) as unknown;
  return schema ? schema.parse(data) : (data as T);
}

// -------------------------------------------------------------
// Unified AI API Client
// -------------------------------------------------------------

export const aiClient = {
  // Credits
  async getCredits(): Promise<Credits> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 100));
      return CreditsSchema.parse(mockAiStore.getCredits());
    }
    return aiFetch("/v1/credits", { method: "GET" }, CreditsSchema);
  },

  // Knowledge Collections
  async listCollections(): Promise<Collection[]> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 150));
      return mockAiStore.getCollections().map((c) => CollectionSchema.parse(c));
    }
    return aiFetch(
      "/v1/knowledge/collections",
      { method: "GET" },
      {
        parse: (val) => (val as unknown[]).map((item) => CollectionSchema.parse(item)),
      },
    );
  },

  async createCollection(data: { name: string; description?: string }): Promise<Collection> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 200));
      return CollectionSchema.parse(mockAiStore.createCollection(data));
    }
    return aiFetch(
      "/v1/knowledge/collections",
      {
        method: "POST",
        body: JSON.stringify(data),
      },
      CollectionSchema,
    );
  },

  async renameCollection(id: string, data: { name: string; description?: string }): Promise<Collection> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 150));
      return CollectionSchema.parse(mockAiStore.renameCollection(id, data));
    }
    return aiFetch(
      `/v1/knowledge/collections/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      },
      CollectionSchema,
    );
  },

  async deleteCollection(id: string): Promise<void> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 200));
      mockAiStore.deleteCollection(id);
      return;
    }
    await aiFetch(`/v1/knowledge/collections/${id}`, { method: "DELETE" });
  },

  // Knowledge Sources
  async listSources(
    collectionId: string,
    params: {
      search?: string;
      status?: SourceStatus;
      type?: SourceType;
      page?: number;
      pageSize?: number;
    } = {},
  ): Promise<PaginatedSources> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 150));
      return PaginatedSourcesSchema.parse(mockAiStore.getSources(collectionId, params));
    }

    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.status) query.set("status", params.status);
    if (params.type) query.set("type", params.type);
    if (params.page) query.set("page", String(params.page));
    if (params.pageSize) query.set("pageSize", String(params.pageSize));

    const qs = query.toString();
    const path = `/v1/knowledge/collections/${collectionId}/sources${qs ? `?${qs}` : ""}`;
    return aiFetch(path, { method: "GET" }, PaginatedSourcesSchema);
  },

  async uploadFileSource(
    collectionId: string,
    file: File,
    allowedRoles?: string[],
    onProgress?: (percent: number) => void,
  ): Promise<Source> {
    if (isMockMode()) {
      // Simulate realistic upload progress in increments
      for (let p = 15; p <= 90; p += 25) {
        await new Promise((r) => setTimeout(r, 80));
        onProgress?.(p);
      }
      onProgress?.(100);
      await new Promise((r) => setTimeout(r, 100));
      return SourceSchema.parse(mockAiStore.addFileSource(collectionId, file, allowedRoles));
    }

    const formData = new FormData();
    formData.append("file", file);
    if (allowedRoles?.length) {
      formData.append("allowedRoles", JSON.stringify(allowedRoles));
    }

    onProgress?.(50);
    const result = await aiFetch<Source>(
      `/v1/knowledge/collections/${collectionId}/sources`,
      {
        method: "POST",
        body: formData,
      },
      SourceSchema,
    );
    onProgress?.(100);
    return result;
  },

  async createNoteSource(
    collectionId: string,
    data: { title: string; content: string; allowedRoles?: string[] },
  ): Promise<Source> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 150));
      return SourceSchema.parse(mockAiStore.addNoteSource(collectionId, data));
    }
    return aiFetch(
      `/v1/knowledge/collections/${collectionId}/sources`,
      {
        method: "POST",
        body: JSON.stringify({
          type: "note",
          title: data.title,
          content: data.content,
          allowedRoles: data.allowedRoles,
        }),
      },
      SourceSchema,
    );
  },

  async updateSourceRoles(id: string, allowedRoles: string[]): Promise<Source> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 150));
      return SourceSchema.parse(mockAiStore.updateSourceRoles(id, allowedRoles));
    }
    return aiFetch(
      `/v1/knowledge/sources/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ allowedRoles }),
      },
      SourceSchema,
    );
  },

  async reindexSource(id: string): Promise<Source> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 150));
      return SourceSchema.parse(mockAiStore.reindexSource(id));
    }
    return aiFetch(`/v1/knowledge/sources/${id}/reindex`, { method: "POST" }, SourceSchema);
  },

  async deleteSource(id: string): Promise<void> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 150));
      mockAiStore.deleteSource(id);
      return;
    }
    await aiFetch(`/v1/knowledge/sources/${id}`, { method: "DELETE" });
  },

  // Chat Threads
  async listThreads(): Promise<ChatThread[]> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 100));
      return mockAiStore.getThreads().map((t) => ChatThreadSchema.parse(t));
    }
    return aiFetch(
      "/v1/chat/threads",
      { method: "GET" },
      {
        parse: (val) => (val as unknown[]).map((item) => ChatThreadSchema.parse(item)),
      },
    );
  },

  async createThread(title?: string): Promise<ChatThread> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 100));
      return ChatThreadSchema.parse(mockAiStore.createThread(title));
    }
    return aiFetch(
      "/v1/chat/threads",
      {
        method: "POST",
        body: JSON.stringify({ title }),
      },
      ChatThreadSchema,
    );
  },

  async renameThread(id: string, title: string): Promise<ChatThread> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 100));
      return ChatThreadSchema.parse(mockAiStore.renameThread(id, title));
    }
    return aiFetch(
      `/v1/chat/threads/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ title }),
      },
      ChatThreadSchema,
    );
  },

  async deleteThread(id: string): Promise<void> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 100));
      mockAiStore.deleteThread(id);
      return;
    }
    await aiFetch(`/v1/chat/threads/${id}`, { method: "DELETE" });
  },

  async getMessages(threadId: string): Promise<ChatMessage[]> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 100));
      return mockAiStore.getMessages(threadId).map((m) => ChatMessageSchema.parse(m));
    }
    return aiFetch(
      `/v1/chat/threads/${threadId}/messages`,
      { method: "GET" },
      {
        parse: (val) => (val as unknown[]).map((item) => ChatMessageSchema.parse(item)),
      },
    );
  },

  /**
   * Send user message and stream assistant response via SSE
   */
  async streamChatMessage(
    threadId: string,
    content: string,
    callbacks: {
      onEvent: (event: SSEEvent) => void;
      onError?: (error: Error) => void;
      onDone?: () => void;
    },
    signal?: AbortSignal,
    pageContext?: Record<string, unknown>,
  ): Promise<void> {
    // Record user message in mock
    if (isMockMode()) {
      mockAiStore.addMessage({
        id: `msg-${Date.now()}`,
        threadId,
        role: "user",
        content,
        citations: [],
        createdAt: new Date().toISOString(),
        pageContext,
      });

      try {
        for await (const event of simulateMockChatStream(threadId, content, pageContext)) {
          if (signal?.aborted) break;
          callbacks.onEvent(event);
        }
        callbacks.onDone?.();
      } catch (err) {
        callbacks.onError?.(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    // Live Server SSE Consumption over POST
    const token = useAuthStore.getState().accessToken;
    const response = await fetch(`${CORTEX_URL}/v1/chat/threads/${threadId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ content, pageContext }),
      signal,
    });

    if (!response.ok) {
      let message = `Stream connection failed (${response.status})`;
      try {
        const err = await response.json();
        if (err.message) message = err.message;
      } catch {
        /* fallback to default */
      }
      throw new AiApiError(message, response.status);
    }

    if (!response.body) {
      throw new Error("ReadableStream not supported by browser environment.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    const parser = createParser({
      onEvent(event) {
        try {
          const rawData = event.data ? JSON.parse(event.data) : {};
          switch (event.event) {
            case "run":
              callbacks.onEvent({ event: "run", data: SSERunDataSchema.parse(rawData) });
              break;
            case "token":
              callbacks.onEvent({ event: "token", data: SSETokenDataSchema.parse(rawData) });
              break;
            case "citation":
              callbacks.onEvent({ event: "citation", data: CitationSchema.parse(rawData) });
              break;
            case "tool_call":
              callbacks.onEvent({ event: "tool_call", data: SSEToolCallDataSchema.parse(rawData) });
              break;
            case "tool_result":
              callbacks.onEvent({ event: "tool_result", data: SSEToolResultDataSchema.parse(rawData) });
              break;
            case "approval_required":
              callbacks.onEvent({
                event: "approval_required",
                data: SSEApprovalRequiredDataSchema.parse(rawData),
              });
              break;
            case "error":
              callbacks.onEvent({ event: "error", data: SSEErrorDataSchema.parse(rawData) });
              break;
            case "done":
              callbacks.onEvent({ event: "done", data: SSEDoneDataSchema.parse(rawData) });
              callbacks.onDone?.();
              break;
          }
        } catch (err) {
          console.error("SSE parsing error:", err, event);
        }
      },
    });

    try {
      let isDone = false;
      while (!isDone) {
        const { done, value } = await reader.read();
        if (done) {
          isDone = true;
          break;
        }
        parser.feed(decoder.decode(value, { stream: true }));
      }
      callbacks.onDone?.();
    } catch (err) {
      if (signal?.aborted) return;
      callbacks.onError?.(err instanceof Error ? err : new Error(String(err)));
    } finally {
      reader.releaseLock();
    }
  },

  // Run human approval
  async sendRunApproval(runId: string, approved: boolean): Promise<void> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 200));
      return;
    }
    await aiFetch(`/v1/chat/runs/${runId}/approval`, {
      method: "POST",
      body: JSON.stringify({ approved }),
    });
  },

  // -------------------------------------------------------------
  // Phase 2: Settings, Models, Providers & Usage APIs
  // -------------------------------------------------------------

  async getSettings(): Promise<AiSettings> {
    if (isMockMode()) {
      return mockAiStore.getSettings();
    }
    const data = await aiFetch("/v1/ai/settings");
    return AiSettingsSchema.parse(data);
  },

  async updateSettings(body: UpdateAiSettingsBody): Promise<AiSettings> {
    if (isMockMode()) {
      return mockAiStore.updateSettings(body);
    }
    const data = await aiFetch("/v1/ai/settings", {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    return AiSettingsSchema.parse(data);
  },

  async getModels(): Promise<AiModelsResponse> {
    if (isMockMode()) {
      return mockAiStore.getModels();
    }
    const data = await aiFetch("/v1/ai/models");
    return AiModelsResponseSchema.parse(data);
  },

  async getProviders(): Promise<AiProvider[]> {
    if (isMockMode()) {
      return mockAiStore.getProviders();
    }
    const data = await aiFetch("/v1/ai/providers");
    return z.array(AiProviderSchema).parse(data);
  },

  async updateProvider(id: ProviderId, body: UpdateAiProviderBody): Promise<AiProvider> {
    if (isMockMode()) {
      return mockAiStore.updateProvider(id, body);
    }
    const data = await aiFetch(`/v1/ai/providers/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    return AiProviderSchema.parse(data);
  },

  async deleteProvider(id: ProviderId): Promise<void> {
    if (isMockMode()) {
      mockAiStore.deleteProvider(id);
      return;
    }
    await aiFetch(`/v1/ai/providers/${id}`, {
      method: "DELETE",
    });
  },

  async testProvider(id: ProviderId): Promise<TestProviderResponse> {
    if (isMockMode()) {
      await new Promise((r) => setTimeout(r, 600));
      return mockAiStore.testProvider(id);
    }
    const data = await aiFetch(`/v1/ai/providers/${id}/test`, {
      method: "POST",
    });
    return TestProviderResponseSchema.parse(data);
  },

  async getCreditsUsage(from?: string, to?: string): Promise<CreditsUsageResponse> {
    if (isMockMode()) {
      return mockAiStore.getCreditsUsage(from, to);
    }
    const query = new URLSearchParams();
    if (from) query.set("from", from);
    if (to) query.set("to", to);
    const qs = query.toString();
    const data = await aiFetch(`/v1/credits/usage${qs ? `?${qs}` : ""}`);
    return CreditsUsageResponseSchema.parse(data);
  },
};
