import type {
  AiModelsResponse,
  AiProvider,
  AiSettings,
  ChatMessage,
  ChatThread,
  Collection,
  Credits,
  PaginatedSources,
  ProviderId,
  Source,
  SourceStatus,
  SourceType,
  SSEEvent,
  TestProviderResponse,
  UpdateAiProviderBody,
  UpdateAiSettingsBody,
  UsagePoint,
  UsageRun,
} from "./types";

interface MockDatabase {
  credits: Credits;
  collections: Collection[];
  sources: Source[];
  threads: ChatThread[];
  messages: Record<string, ChatMessage[]>;
  settings: AiSettings;
  providers: AiProvider[];
  providerKeys: Record<string, string>;
  testFailNext: boolean;
  usageRuns: UsageRun[];
}

// Initial mock database state
function createInitialDatabase(): MockDatabase {
  const collections: Collection[] = [
    {
      id: "col-platform-sec",
      name: "Platform Security & Governance",
      description: "SOC2 compliance frameworks, zero-trust network policies, and audit procedures.",
      sourceCount: 4,
      scope: "platform",
      createdAt: "2026-09-12T10:00:00Z",
    },
    {
      id: "col-product-kb",
      name: "Engineering & Architecture Playbooks",
      description: "Distributed system blueprints, database schema rules, and API design conventions.",
      sourceCount: 3,
      scope: "tenant",
      createdAt: "2026-09-18T14:30:00Z",
    },
    {
      id: "col-hr-benefits",
      name: "People Ops & Company Handbook",
      description: "Leave policies, travel allowances, remote workspace stipends, and onboarding checklists.",
      sourceCount: 2,
      scope: "tenant",
      createdAt: "2026-10-01T09:15:00Z",
    },
  ];

  const sources: Source[] = [
    {
      id: "src-soc2",
      collectionId: "col-platform-sec",
      name: "SOC2_Type_II_Controls_Matrix.pdf",
      type: "pdf",
      sizeBytes: 2450800,
      status: "ready",
      scope: "platform",
      allowedRoles: ["root", "admin", "compliance"],
      createdAt: "2026-09-12T10:15:00Z",
    },
    {
      id: "src-zero-trust",
      collectionId: "col-platform-sec",
      name: "Zero_Trust_Network_Architecture.docx",
      type: "docx",
      sizeBytes: 1120000,
      status: "ready",
      scope: "platform",
      allowedRoles: ["root", "admin"],
      createdAt: "2026-09-14T11:20:00Z",
    },
    {
      id: "src-audit-log",
      collectionId: "col-platform-sec",
      name: "Audit_Logging_Specification.md",
      type: "md",
      sizeBytes: 48900,
      status: "ready",
      scope: "platform",
      allowedRoles: ["root", "admin", "developer"],
      createdAt: "2026-09-15T16:00:00Z",
    },
    {
      id: "src-incident-playbook",
      collectionId: "col-platform-sec",
      name: "Sev1_Incident_Escalation.note",
      type: "note",
      sizeBytes: 15400,
      status: "ready",
      scope: "platform",
      allowedRoles: ["root", "admin", "oncall"],
      createdAt: "2026-09-16T08:00:00Z",
    },
    {
      id: "src-arch-rfc",
      collectionId: "col-product-kb",
      name: "RFC_044_Event_Driven_Ingestion.pdf",
      type: "pdf",
      sizeBytes: 3105400,
      status: "ready",
      scope: "tenant",
      allowedRoles: ["admin", "developer", "lead"],
      createdAt: "2026-09-18T15:00:00Z",
    },
    {
      id: "src-db-conventions",
      collectionId: "col-product-kb",
      name: "PostgreSQL_MultiTenant_Schema_Standard.md",
      type: "md",
      sizeBytes: 87400,
      status: "processing",
      scope: "tenant",
      allowedRoles: ["admin", "developer"],
      createdAt: "2026-10-20T11:45:00Z",
    },
    {
      id: "src-api-rules",
      collectionId: "col-product-kb",
      name: "REST_API_Design_Guidelines_v3.docx",
      type: "docx",
      sizeBytes: 940300,
      status: "queued",
      scope: "tenant",
      allowedRoles: ["admin", "developer"],
      createdAt: "2026-10-21T07:10:00Z",
    },
    {
      id: "src-remote-stipend",
      collectionId: "col-hr-benefits",
      name: "2026_Remote_Equipment_Guidelines.pdf",
      type: "pdf",
      sizeBytes: 654000,
      status: "ready",
      scope: "tenant",
      allowedRoles: ["admin", "employee", "contractor"],
      createdAt: "2026-10-01T10:00:00Z",
    },
    {
      id: "src-leave-policy",
      collectionId: "col-hr-benefits",
      name: "Paid_Time_Off_and_Holidays.txt",
      type: "txt",
      sizeBytes: 32000,
      status: "ready",
      scope: "tenant",
      allowedRoles: ["admin", "employee"],
      createdAt: "2026-10-02T13:20:00Z",
    },
  ];

  const threads: ChatThread[] = [
    {
      id: "thread-compliance",
      title: "SOC2 multi-tenant database isolation review",
      updatedAt: "2026-10-21T08:30:00Z",
    },
    {
      id: "thread-remote-policy",
      title: "Remote equipment stipend clarification",
      updatedAt: "2026-10-20T16:15:00Z",
    },
  ];

  const messages: Record<string, ChatMessage[]> = {
    "thread-compliance": [
      {
        id: "msg-1",
        threadId: "thread-compliance",
        role: "user",
        content: "What are our compliance requirements for database tenancy isolation under SOC2?",
        citations: [],
        createdAt: "2026-10-21T08:29:00Z",
      },
      {
        id: "msg-2",
        threadId: "thread-compliance",
        role: "assistant",
        content:
          "Under our documented **SOC2 Type II controls**, database tenancy isolation must satisfy the following principles:\n\n1. **Logical Separation**: Every customer payload must be tagged with a cryptographically verified `tenant_id` at the gateway layer, and queries must enforce row-level security or dedicated schema namespaces.\n2. **Migration Guardrails**: All schema updates require dual review and execution through an automated CI/CD pipeline.\n3. **Audit Trail**: Every cross-tenant access request triggers an immutable security event log.",
        citations: [
          {
            sourceId: "src-soc2",
            sourceName: "SOC2_Type_II_Controls_Matrix.pdf",
            scope: "platform",
            chunkId: "chk-soc2-p14",
            snippet:
              "Section 4.2: Tenancy isolation must enforce schema boundary rules and cryptographic request token verification for all microservices.",
            page: 14,
          },
          {
            sourceId: "src-zero-trust",
            sourceName: "Zero_Trust_Network_Architecture.docx",
            scope: "platform",
            chunkId: "chk-zt-p8",
            snippet:
              "Cross-tenant network traversal is blocked by default at the service mesh layer with mTLS authentication enforced.",
            page: 8,
          },
        ],
        createdAt: "2026-10-21T08:30:00Z",
      },
    ],
    "thread-remote-policy": [
      {
        id: "msg-3",
        threadId: "thread-remote-policy",
        role: "user",
        content: "How much is the annual equipment stipend and what items qualify?",
        citations: [],
        createdAt: "2026-10-20T16:14:00Z",
      },
      {
        id: "msg-4",
        threadId: "thread-remote-policy",
        role: "assistant",
        content:
          "According to the **2026 Remote Equipment Guidelines**, full-time employees are eligible for an annual home office allowance of **$1,200 USD** (or local currency equivalent).\n\n### Qualifying Items:\n- Ergonomic chairs and height-adjustable desks\n- External monitors, docks, and video conferencing equipment\n- Noise-canceling headphones and keyboards",
        citations: [
          {
            sourceId: "src-remote-stipend",
            sourceName: "2026_Remote_Equipment_Guidelines.pdf",
            scope: "tenant",
            chunkId: "chk-stipend-p2",
            snippet:
              "Annual stipend of up to $1,200 is available for home office ergonomic setup and hardware peripherals upon submitting itemized receipts.",
            page: 2,
          },
        ],
        createdAt: "2026-10-20T16:15:00Z",
      },
    ],
  };

  return {
    credits: { balance: 1420, limit: 5000 },
    collections,
    sources,
    threads,
    messages,
    settings: {
      assistantEnabled: true,
      defaultLauncher: "header",
      scope: "tenant",
    },
    providers: [
      {
        id: "anthropic",
        status: "not_configured",
      },
      {
        id: "openai",
        status: "configured",
        keyLast4: "4921",
        chatModel: "gpt-4o",
        embeddingModel: "text-embedding-3-small",
      },
      {
        id: "google",
        status: "not_configured",
      },
      {
        id: "openai_compatible",
        status: "invalid",
        keyLast4: "8831",
        baseUrl: "https://api.together.xyz/v1",
        chatModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
      },
    ],
    providerKeys: {
      openai: "sk-proj-mock-valid-key-4921",
      openai_compatible: "sk-mock-invalid-key-8831",
    },
    testFailNext: true,
    usageRuns: [
      {
        id: "run-901",
        createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
        creditsUsed: 12,
        usesOwnKey: false,
        summary: "Queried SOC2 compliance checklist for tenant data residency",
      },
      {
        id: "run-902",
        createdAt: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
        creditsUsed: 0,
        usesOwnKey: true,
        summary: "Generated API gateway configuration snippet using BYOK OpenAI",
      },
      {
        id: "run-903",
        createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
        creditsUsed: 16,
        usesOwnKey: false,
        summary: "Summarized engineering architecture playbook RFC_044",
      },
      {
        id: "run-904",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
        creditsUsed: 8,
        usesOwnKey: false,
        summary: "Analyzed user permission roles across organization members",
      },
      {
        id: "run-905",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        creditsUsed: 0,
        usesOwnKey: true,
        summary: "Assisted with queue error retry strategy using BYOK",
      },
    ],
  };
}

// Global in-memory instance surviving HMR in browser window
const GLOBAL_KEY = "__AI_MODULE_MOCK_DB__";

function getDatabase(): MockDatabase {
  if (typeof window === "undefined") {
    return createInitialDatabase();
  }
  const win = window as unknown as Record<string, MockDatabase>;
  if (!win[GLOBAL_KEY]) {
    win[GLOBAL_KEY] = createInitialDatabase();
  }
  return win[GLOBAL_KEY];
}

export const mockAiStore = {
  getCredits(): Credits {
    return getDatabase().credits;
  },

  deductCredits(amount: number): Credits {
    const db = getDatabase();
    db.credits.balance = Math.max(0, db.credits.balance - amount);
    return db.credits;
  },

  getCollections(): Collection[] {
    const db = getDatabase();
    // Update source counts dynamically
    return db.collections.map((col) => ({
      ...col,
      sourceCount: db.sources.filter((s) => s.collectionId === col.id).length,
    }));
  },

  createCollection(data: { name: string; description?: string }): Collection {
    const db = getDatabase();
    const newCollection: Collection = {
      id: `col-${Date.now()}`,
      name: data.name,
      description: data.description,
      sourceCount: 0,
      scope: "tenant",
      createdAt: new Date().toISOString(),
    };
    db.collections.unshift(newCollection);
    return newCollection;
  },

  renameCollection(id: string, data: { name: string; description?: string }): Collection {
    const db = getDatabase();
    const col = db.collections.find((c) => c.id === id);
    if (!col) throw new Error("Collection not found");
    col.name = data.name;
    if (data.description !== undefined) col.description = data.description;
    return col;
  },

  deleteCollection(id: string): void {
    const db = getDatabase();
    db.collections = db.collections.filter((c) => c.id !== id);
    db.sources = db.sources.filter((s) => s.collectionId !== id);
  },

  getSources(
    collectionId: string,
    params: {
      search?: string;
      status?: SourceStatus;
      type?: SourceType;
      page?: number;
      pageSize?: number;
    } = {},
  ): PaginatedSources {
    const db = getDatabase();

    // Auto-advance non-final source statuses for realistic ingestion simulation
    db.sources.forEach((source) => {
      if (source.status === "queued") {
        source.status = "processing";
      } else if (source.status === "processing") {
        // 95% ready, 5% simulated failure to demonstrate error state
        source.status = Math.random() > 0.1 ? "ready" : "failed";
        if (source.status === "failed") {
          source.error = "Text extraction failed: corrupted document structure or unsupported font encoding.";
        }
      }
    });

    let items = db.sources.filter((s) => s.collectionId === collectionId);

    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter((s) => s.name.toLowerCase().includes(q));
    }

    if (params.status) {
      items = items.filter((s) => s.status === params.status);
    }

    if (params.type) {
      items = items.filter((s) => s.type === params.type);
    }

    const total = items.length;
    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.max(1, params.pageSize ?? 10);
    const start = (page - 1) * pageSize;
    const paged = items.slice(start, start + pageSize);

    return {
      items: paged,
      total,
    };
  },

  addFileSource(
    collectionId: string,
    file: { name: string; size: number },
    allowedRoles: string[] = ["admin", "developer"],
  ): Source {
    const db = getDatabase();
    const ext = file.name.split(".").pop()?.toLowerCase() || "txt";
    const validExts: SourceType[] = ["pdf", "docx", "xlsx", "csv", "txt", "md"];
    const type = validExts.includes(ext as SourceType) ? (ext as SourceType) : "txt";

    const newSource: Source = {
      id: `src-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      collectionId,
      name: file.name,
      type,
      sizeBytes: file.size,
      status: "queued",
      scope: "tenant",
      allowedRoles: allowedRoles.length ? allowedRoles : ["admin", "developer", "employee"],
      createdAt: new Date().toISOString(),
    };

    db.sources.unshift(newSource);
    return newSource;
  },

  addNoteSource(collectionId: string, data: { title: string; content: string; allowedRoles?: string[] }): Source {
    const db = getDatabase();
    const newSource: Source = {
      id: `src-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      collectionId,
      name: `${data.title}.note`,
      type: "note",
      sizeBytes: new Blob([data.content]).size,
      status: "queued",
      scope: "tenant",
      allowedRoles: data.allowedRoles?.length ? data.allowedRoles : ["admin", "developer"],
      createdAt: new Date().toISOString(),
    };

    db.sources.unshift(newSource);
    return newSource;
  },

  updateSourceRoles(id: string, allowedRoles: string[]): Source {
    const db = getDatabase();
    const src = db.sources.find((s) => s.id === id);
    if (!src) throw new Error("Source not found");
    src.allowedRoles = allowedRoles;
    return src;
  },

  reindexSource(id: string): Source {
    const db = getDatabase();
    const src = db.sources.find((s) => s.id === id);
    if (!src) throw new Error("Source not found");
    src.status = "queued";
    delete src.error;
    return src;
  },

  deleteSource(id: string): void {
    const db = getDatabase();
    db.sources = db.sources.filter((s) => s.id !== id);
  },

  getThreads(): ChatThread[] {
    const db = getDatabase();
    return [...db.threads].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  },

  createThread(title?: string): ChatThread {
    const db = getDatabase();
    const newThread: ChatThread = {
      id: `thread-${Date.now()}`,
      title: title ?? "New Conversation",
      updatedAt: new Date().toISOString(),
    };
    db.threads.unshift(newThread);
    db.messages[newThread.id] = [];
    return newThread;
  },

  renameThread(id: string, title: string): ChatThread {
    const db = getDatabase();
    const th = db.threads.find((t) => t.id === id);
    if (!th) throw new Error("Thread not found");
    th.title = title;
    th.updatedAt = new Date().toISOString();
    return th;
  },

  deleteThread(id: string): void {
    const db = getDatabase();
    db.threads = db.threads.filter((t) => t.id !== id);
    delete db.messages[id];
  },

  getMessages(threadId: string): ChatMessage[] {
    const db = getDatabase();
    return db.messages[threadId] || [];
  },

  addMessage(message: ChatMessage): void {
    const db = getDatabase();
    if (!db.messages[message.threadId]) {
      db.messages[message.threadId] = [];
    }
    db.messages[message.threadId].push(message);

    // Update thread timestamp
    const th = db.threads.find((t) => t.id === message.threadId);
    if (th) {
      th.updatedAt = new Date().toISOString();
      if (th.title === "New Conversation" && message.role === "user") {
        th.title = message.content.slice(0, 40) + (message.content.length > 40 ? "..." : "");
      }
    }
  },

  getSettings(): AiSettings {
    const db = getDatabase();
    return { ...db.settings };
  },

  updateSettings(data: UpdateAiSettingsBody): AiSettings {
    const db = getDatabase();
    if (data.assistantEnabled !== undefined) {
      db.settings.assistantEnabled = data.assistantEnabled;
    }
    if (data.defaultLauncher !== undefined) {
      db.settings.defaultLauncher = data.defaultLauncher;
    }
    return { ...db.settings };
  },

  getModels(): AiModelsResponse {
    return {
      providers: [
        {
          id: "anthropic",
          chatModels: ["claude-3-7-sonnet-20250219", "claude-3-5-sonnet-20241022", "claude-3-5-haiku-20241022"],
          embeddingModels: ["voyage-3", "voyage-3-lite"],
        },
        {
          id: "openai",
          chatModels: ["gpt-4o", "gpt-4o-mini", "o1", "o3-mini"],
          embeddingModels: ["text-embedding-3-small", "text-embedding-3-large"],
        },
        {
          id: "google",
          chatModels: ["gemini-2.0-flash", "gemini-1.5-pro", "gemini-1.5-flash"],
          embeddingModels: ["text-embedding-004"],
        },
        {
          id: "openai_compatible",
          chatModels: [
            "meta-llama/Llama-3.3-70B-Instruct-Turbo",
            "deepseek-ai/DeepSeek-V3",
            "mistralai/Mistral-Large-2407",
          ],
          embeddingModels: ["BAAI/bge-m3"],
        },
      ],
    };
  },

  getProviders(): AiProvider[] {
    const db = getDatabase();
    return db.providers.map((p) => ({ ...p }));
  },

  updateProvider(id: ProviderId, data: UpdateAiProviderBody): AiProvider {
    const db = getDatabase();
    let provider = db.providers.find((p) => p.id === id);
    if (!provider) {
      provider = { id, status: "not_configured" };
      db.providers.push(provider);
    }
    if (data.apiKey) {
      db.providerKeys[id] = data.apiKey;
      provider.keyLast4 = data.apiKey.slice(-4);
      provider.status = "configured";
    }
    if (data.baseUrl !== undefined) provider.baseUrl = data.baseUrl;
    if (data.chatModel !== undefined) provider.chatModel = data.chatModel;
    if (data.embeddingModel !== undefined) provider.embeddingModel = data.embeddingModel;
    return { ...provider };
  },

  deleteProvider(id: ProviderId): void {
    const db = getDatabase();
    const provider = db.providers.find((p) => p.id === id);
    if (provider) {
      provider.status = "not_configured";
      delete provider.keyLast4;
      delete provider.baseUrl;
      delete provider.chatModel;
      delete provider.embeddingModel;
    }
    delete db.providerKeys[id];
  },

  testProvider(id: ProviderId): TestProviderResponse {
    const db = getDatabase();
    const provider = db.providers.find((p) => p.id === id);
    if (!provider || provider.status === "not_configured") {
      return { ok: false, message: "Provider is not configured with an API key." };
    }
    // Simulate one failure to demonstrate error toast & invalid state handling
    if (db.testFailNext || provider.status === "invalid") {
      db.testFailNext = false;
      return {
        ok: false,
        message: "Connection failed: Handshake timed out or provider credentials were rejected (HTTP 401).",
      };
    }
    return { ok: true, message: `Successfully verified connection to ${id} endpoint.` };
  },

  getCreditsUsage(_from?: string, _to?: string): { points: UsagePoint[]; runs: UsageRun[] } {
    const db = getDatabase();
    const points: UsagePoint[] = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().slice(0, 10);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const base = isWeekend ? 15 : 65 + ((i * 17) % 40);
      points.push({ date: dateStr, credits: base });
    }
    return {
      points,
      runs: [...db.usageRuns],
    };
  },

  isUsingOwnKey(): boolean {
    const db = getDatabase();
    return db.providers.some((p) => p.status === "configured" && p.keyLast4);
  },
};

/**
 * Generator that yields typed SSEEvents for simulated mock streaming.
 */
export async function* simulateMockChatStream(
  _threadId: string,
  userPrompt: string,
  pageContext?: Record<string, unknown>,
): AsyncGenerator<SSEEvent> {
  const runId = `run-${Date.now()}`;
  const assistantMsgId = `msg-${Date.now()}`;

  // 1. run event
  yield {
    event: "run",
    data: { runId, messageId: assistantMsgId },
  };
  await new Promise((r) => setTimeout(r, 200));

  // 2. tool_call event
  const callId = `call-${Math.random().toString(36).substring(2, 7)}`;
  yield {
    event: "tool_call",
    data: {
      callId,
      name: "search_knowledge_hub",
      label: "Querying collections for relevant tenant & platform documents",
    },
  };
  await new Promise((r) => setTimeout(r, 600));

  // 3. tool_result event
  yield {
    event: "tool_result",
    data: {
      callId,
      ok: true,
      summary: "Retrieved 3 document chunks from SOC2 controls and Engineering specs",
    },
  };
  await new Promise((r) => setTimeout(r, 300));

  // Check if prompt requires simulated human approval
  const needsApproval =
    userPrompt.toLowerCase().includes("delete") ||
    userPrompt.toLowerCase().includes("deploy") ||
    userPrompt.toLowerCase().includes("approve") ||
    userPrompt.toLowerCase().includes("permission");

  if (needsApproval) {
    yield {
      event: "approval_required",
      data: {
        runId,
        action: "Elevated Security Action: Schema Re-indexing",
        description:
          "The assistant requests permission to trigger a full index rebuild across all tenant collections. This action consumes 25 credits.",
      },
    };
    return;
  }

  // Answer generation tokens with contextual awareness if pageContext was sent
  let contextPrefix = "";
  if (pageContext?.page || pageContext?.title) {
    const pageName = (pageContext.title as string) || (pageContext.page as string);
    const selCount = Array.isArray(pageContext.selection) ? pageContext.selection.length : 0;
    contextPrefix = `*Context active: ${pageName}${selCount > 0 ? ` with ${selCount} item(s) selected` : ""}*\n\n`;
  }

  const sampleAnswer =
    contextPrefix +
    `Based on your organization's knowledge base and current operational context, here is what is documented regarding your inquiry:\n\n` +
    `1. **Access Controls & Verification**: Under our zero-trust baseline, all service communications require mutual authentication. Client requests must never specify their own scope parameters—the gateway derives tenant boundaries directly from the verified authorization context.\n\n` +
    `2. **Operational Guardrails**: Critical operations (such as collection deletion or re-indexing) require administrative permissions (` +
    "`ai.knowledge.delete`" +
    `) and are tracked in the immutable security audit log.\n\n` +
    `3. **Ingestion Pipeline**: Uploaded documents (PDF, DOCX, XLSX, Markdown) undergo automated vectorization. Allowed roles restrict visibility so restricted sources are never returned in search results for unauthorized team members.\n\n` +
    `Would you like to examine the citation sources or adjust the document access roles?`;

  const tokens = sampleAnswer.match(/.{1,8}/g) || [sampleAnswer];

  let citationEmitted1 = false;
  let citationEmitted2 = false;

  for (let i = 0; i < tokens.length; i++) {
    yield {
      event: "token",
      data: { text: tokens[i] },
    };
    await new Promise((r) => setTimeout(r, 25));

    // Emit citation 1 around 25% of progress
    if (!citationEmitted1 && i > tokens.length * 0.25) {
      citationEmitted1 = true;
      yield {
        event: "citation",
        data: {
          sourceId: "src-soc2",
          sourceName: "SOC2_Type_II_Controls_Matrix.pdf",
          scope: "platform",
          chunkId: "chk-soc2-sec4",
          snippet:
            "Section 4.1: Access controls must be enforced cryptographically. Scoping parameters sent by the client must be ignored in favor of server-side token identity verification.",
          page: 14,
        },
      };
    }

    // Emit citation 2 around 65% of progress
    if (!citationEmitted2 && i > tokens.length * 0.65) {
      citationEmitted2 = true;
      yield {
        event: "citation",
        data: {
          sourceId: "src-arch-rfc",
          sourceName: "RFC_044_Event_Driven_Ingestion.pdf",
          scope: "tenant",
          chunkId: "chk-rfc-sec2",
          snippet:
            "Ingestion workers process file chunks asynchronously. Document-level role mappings restrict retrieval queries during conversational inference.",
          page: 6,
        },
      };
    }
  }

  // Deduct credits if using platform keys; if BYOK is active, 0 credits used
  const usesOwnKey = mockAiStore.isUsingOwnKey();
  const creditsUsed = usesOwnKey ? 0 : 12;
  if (!usesOwnKey) {
    mockAiStore.deductCredits(creditsUsed);
  }

  // 4. done event
  yield {
    event: "done",
    data: { creditsUsed, usesOwnKey },
  };
}
