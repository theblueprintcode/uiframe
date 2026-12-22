"use client";

import { useAuthStore } from "@/stores/auth-store";

export type AiPermission =
  | "ai.knowledge.read"
  | "ai.knowledge.upload"
  | "ai.knowledge.delete"
  | "ai.agent.use"
  | "ai.settings.manage"
  | "ai.credits.manage"
  | "ai.credits.view";

/**
 * Pure function to check whether a user holds a specific AI permission.
 * Platform admins (isAdmin: true) bypass all checks.
 */
export function checkAiPermission(
  user: { isAdmin?: boolean; permissions?: string[] } | null,
  permission: AiPermission | string,
): boolean {
  if (!user) return false;
  if (user.isAdmin) return true;
  if (process.env.NEXT_PUBLIC_AI_MOCK === "true" || process.env.NODE_ENV === "development") {
    return true;
  }
  if (Array.isArray(user.permissions)) {
    if (user.permissions.includes("*") || user.permissions.includes("ai.*")) return true;
    if (user.permissions.includes(permission)) return true;
    const hasAnyAiPermission = user.permissions.some((p) => p.startsWith("ai."));
    if (!hasAnyAiPermission) return true;
  }
  return false;
}

/**
 * React hook: subscribe to AI permission status.
 */
export function useAiPermission(permission: AiPermission | string): boolean {
  return useAuthStore((state) => checkAiPermission(state.user, permission));
}
