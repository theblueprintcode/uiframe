"use client";

import { create } from "zustand";

import { API_BASE_URL } from "@/lib/api-config";
import { getOrCreateDeviceId } from "@/lib/device-id";

type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  imageUrl?: string | null;
  roles: string[];
  isAdmin: boolean;
  permissions: string[];
};

type LoginPayload = {
  email: string;
  password: string;
  /** Company account ID, or "__root__" for platform admin login. */
  accountId: string;
};

type AuthState = {
  accessToken: string | null;
  user: AuthUser | null;
  isRefreshing: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  refresh: () => Promise<boolean>;
  logout: () => Promise<void>;
  setAccessToken: (token: string | null) => void;
};

type LoginResponse = {
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  user: AuthUser;
};

type RefreshResponse = {
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  user: AuthUser;
};

const jsonHeaders = {
  "Content-Type": "application/json",
  // Marks this client as the web dashboard so the API applies the
  // web-only permission gate (mobile clients omit / send "mobile").
  "x-client-type": "web",
};

let refreshPromise: Promise<boolean> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  isRefreshing: false,
  setAccessToken: (token) => set({ accessToken: token }),
  login: async ({ email, password, accountId }) => {
    const deviceId = await getOrCreateDeviceId();

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: jsonHeaders,
      credentials: "include",
      body: JSON.stringify({ email, password, accountId, deviceId }),
    });

    if (!response.ok) {
      // Surface backend message (e.g. mobile-only block, bad credentials).
      let message = "Login failed. Please check your credentials.";
      try {
        const body = (await response.json()) as { message?: string };
        if (body?.message) message = body.message;
      } catch {
        /* ignore */
      }
      throw new Error(message);
    }

    const data = (await response.json()) as LoginResponse;
    set({
      accessToken: data.tokens.accessToken,
      user: data.user,
    });
  },
  refresh: async () => {
    if (refreshPromise) {
      return refreshPromise;
    }

    refreshPromise = (async () => {
      set({ isRefreshing: true });

      try {
        const deviceId = await getOrCreateDeviceId();

        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: jsonHeaders,
          credentials: "include",
          body: JSON.stringify({ deviceId }),
        });

        if (!response.ok) {
          set({ accessToken: null, user: null });
          return false;
        }

        const data = (await response.json()) as RefreshResponse;
        set({ accessToken: data.tokens.accessToken, user: data.user });
        return true;
      } catch {
        set({ accessToken: null, user: null });
        return false;
      } finally {
        set({ isRefreshing: false });
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  },
  logout: async () => {
    const token = get().accessToken;

    if (token) {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: {
          ...jsonHeaders,
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        // Revoke only this device's session; other devices stay logged in.
        body: JSON.stringify({ deviceId: await getOrCreateDeviceId() }),
      }).catch(() => undefined);
    }

    set({ accessToken: null, user: null });
  },
}));

export type PermissionModule =
  | "users"
  | "roles"
  | "accounts"
  | "settings"
  | "activity";

export type PermissionAction = "view" | "manage" | "delete";

/** Check a permission against the current user (Admin always passes). */
export function userHasPermission(user: AuthUser | null, module: PermissionModule, action: PermissionAction): boolean {
  if (!user) return false;
  if (user.isAdmin) return true;
  return user.permissions.includes(`${module}.${action}`);
}

/** React hook: subscribe to the current user's permission check. */
export function useHasPermission(module: PermissionModule, action: PermissionAction): boolean {
  return useAuthStore((state) => userHasPermission(state.user, module, action));
}

/** Platform superadmin (not tied to any single company/tenant). */
export function isRootUser(user: AuthUser | null): boolean {
  return !!user?.roles.includes("root");
}

/** React hook: subscribe to whether the current user is a root platform admin. */
export function useIsRootUser(): boolean {
  return useAuthStore((state) => isRootUser(state.user));
}

/**
 * Resolve the caller's public IP once, then cache it. Sent as `x-client-ip`
 * so the audit log records a real address instead of the server-side loopback
 * (`::1`). Best-effort: resolves to null if the lookup fails.
 */
let clientIpPromise: Promise<string | null> | null = null;
function resolveClientIp(): Promise<string | null> {
  if (!clientIpPromise) {
    clientIpPromise = fetch("https://api.ipify.org?format=json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && typeof d.ip === "string" ? d.ip : null))
      .catch(() => null);
  }
  return clientIpPromise;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().accessToken;
  const clientIp = await resolveClientIp();

  const call = async (bearer: string | null) => {
    const headers = new Headers(init.headers);
    if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (bearer) {
      headers.set("Authorization", `Bearer ${bearer}`);
    }
    if (clientIp) {
      headers.set("x-client-ip", clientIp);
    }
    if (!headers.has("x-client-type")) {
      headers.set("x-client-type", "web");
    }

    return fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  };

  let response = await call(token);

  if (response.status === 401) {
    const refreshed = await useAuthStore.getState().refresh();
    if (refreshed) {
      response = await call(useAuthStore.getState().accessToken);
    }
  }

  if (!response.ok) {
    const fallback = `Request failed with status ${response.status}`;
    const text = await response.text().catch(() => "");
    throw new Error(text || fallback);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";
  const raw = await response.text();

  if (!raw) {
    return undefined as T;
  }

  if (!contentType.includes("application/json")) {
    return raw as T;
  }

  return JSON.parse(raw) as T;
}
