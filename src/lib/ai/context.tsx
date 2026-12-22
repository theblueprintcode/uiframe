"use client";

import * as React from "react";

/**
 * ============================================================================
 * SECURITY NOTICE & ARCHITECTURAL BOUNDARY:
 *
 * The page context (`AiPageContextSnapshot`) published by dashboard screens is
 * an UNTRUSTED HINT provided by the client application.
 *
 * 1. The backend Cortex engine must NEVER use `pageContext` to determine
 *    permissions, tenant scope, user identity, or authorization boundaries.
 * 2. Scope and permissions must ALWAYS be derived strictly from the verified
 *    JWT / session credentials presented to the API gateway.
 * 3. Never include secrets, tokens, passwords, raw hashes, or document binary
 *    contents in this snapshot.
 * ============================================================================
 */

export interface AiPageContextSnapshot {
  page: string; // e.g. "users", "organizations", "roles", "queues", "knowledge"
  title: string;
  entity?: { type: string; id: string; name?: string };
  filters?: Record<string, unknown>;
  selection?: Array<{ id: string; label?: string }>;
  metadata?: Record<string, unknown>;
}

// 4 KB max serialization cap to prevent context window bloat
const MAX_CONTEXT_BYTES = 4096;

/**
 * Filter out sensitive keys and ensure payload conforms to serialization cap.
 */
export function sanitizeAndCapContext(
  ctx: Record<string, unknown>,
  maxBytes = MAX_CONTEXT_BYTES,
): Record<string, unknown> {
  const SENSITIVE_PATTERN = /password|secret|token|apikey|authorization|credential/i;

  const sanitizeObj = (obj: unknown, depth = 0): unknown => {
    if (depth > 4) return undefined;
    if (Array.isArray(obj)) {
      return obj.slice(0, 20).map((item) => sanitizeObj(item, depth + 1));
    }
    if (obj !== null && typeof obj === "object") {
      const sanitized: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
        if (SENSITIVE_PATTERN.test(k)) continue;
        const val = sanitizeObj(v, depth + 1);
        if (val !== undefined) sanitized[k] = val;
      }
      return sanitized;
    }
    return obj;
  };

  let cleaned = (sanitizeObj(ctx) as Record<string, unknown>) || {};
  let serialized = JSON.stringify(cleaned);

  // If over maxBytes, drop metadata, then filters, then trim selection
  if (serialized.length > maxBytes && cleaned.metadata) {
    const { metadata: _, ...rest } = cleaned;
    cleaned = rest;
    serialized = JSON.stringify(cleaned);
  }

  if (serialized.length > maxBytes && cleaned.filters) {
    const { filters: _, ...rest } = cleaned;
    cleaned = rest;
    serialized = JSON.stringify(cleaned);
  }

  if (serialized.length > maxBytes && Array.isArray(cleaned.selection)) {
    cleaned = {
      ...cleaned,
      selection: (cleaned.selection as Array<{ id: string }>).slice(0, 3),
    };
  }

  return cleaned;
}

interface AiPageContextValue {
  snapshot: AiPageContextSnapshot | null;
  setSnapshot: (snapshot: AiPageContextSnapshot | null) => void;
  isDismissed: boolean;
  dismissContext: () => void;
  restoreContext: () => void;
}

const AiPageContext = React.createContext<AiPageContextValue>({
  snapshot: null,
  setSnapshot: () => undefined,
  isDismissed: false,
  dismissContext: () => undefined,
  restoreContext: () => undefined,
});

export function AiPageContextProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshotState] = React.useState<AiPageContextSnapshot | null>(null);
  const [isDismissed, setIsDismissed] = React.useState(false);

  const setSnapshot = React.useCallback((newSnapshot: AiPageContextSnapshot | null) => {
    setSnapshotState(newSnapshot);
    setIsDismissed(false); // Reset dismissal on route / snapshot change
  }, []);

  const dismissContext = React.useCallback(() => {
    setIsDismissed(true);
  }, []);

  const restoreContext = React.useCallback(() => {
    setIsDismissed(false);
  }, []);

  const value = React.useMemo(
    () => ({
      snapshot,
      setSnapshot,
      isDismissed,
      dismissContext,
      restoreContext,
    }),
    [snapshot, setSnapshot, isDismissed, dismissContext, restoreContext],
  );

  return <AiPageContext.Provider value={value}>{children}</AiPageContext.Provider>;
}

export function useCurrentAiContext() {
  return React.useContext(AiPageContext);
}

/**
 * Shallow compare utility to prevent render loops when snapshots are instantiated inline
 */
function areSnapshotsEqual(a: AiPageContextSnapshot | null, b: AiPageContextSnapshot | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  if (a.page !== b.page || a.title !== b.title) return false;
  if (a.entity?.id !== b.entity?.id || a.entity?.type !== b.entity?.type) return false;
  if (JSON.stringify(a.filters) !== JSON.stringify(b.filters)) return false;
  if (JSON.stringify(a.selection) !== JSON.stringify(b.selection)) return false;
  return true;
}

/**
 * Hook for pages to publish their structured context to the assistant.
 */
export function useAiPageContext(snapshot: AiPageContextSnapshot | null): void {
  const { setSnapshot } = useCurrentAiContext();
  const prevRef = React.useRef<AiPageContextSnapshot | null>(null);

  React.useEffect(() => {
    if (!areSnapshotsEqual(prevRef.current, snapshot)) {
      prevRef.current = snapshot;
      setSnapshot(snapshot);
    }
  }, [snapshot, setSnapshot]);

  React.useEffect(() => {
    return () => {
      // Unregister on unmount
      setSnapshot(null);
      prevRef.current = null;
    };
  }, [setSnapshot]);
}

/**
 * Static map of suggested prompt chips based on active screen
 */
export const PAGE_SUGGESTED_PROMPTS: Record<string, string[]> = {
  users: [
    "Why is this user inactive or unable to log in?",
    "Review role assignments and permission grants",
    "Explain user authentication failure event",
  ],
  organizations: [
    "Summarize subscription status and tenant tier",
    "What are the resource limits for this organization?",
    "List members with administrative access",
  ],
  roles: [
    "Explain difference between Admin and Member roles",
    "Which roles have permissions to manage knowledge sources?",
    "Audit principle-of-least-privilege compliance",
  ],
  queues: [
    "Why are jobs in the ingestion queue failing?",
    "Check average latency and lane backlog",
    "Suggest retry and backoff parameters for this lane",
  ],
  knowledge: [
    "Summarize documents in the selected collection",
    "Check for document parsing and indexing warnings",
    "Which sources were updated within the last 7 days?",
  ],
  default: [
    "What operational playbooks are in our knowledge base?",
    "How do I configure Bring-Your-Own-Key model providers?",
    "Review tenant security and compliance policies",
  ],
};
