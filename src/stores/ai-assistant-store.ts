import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { LauncherPlacement } from "@/lib/ai/types";

export type FloatingCorner = "bottom-right" | "bottom-left";

interface AiAssistantState {
  // Panel visibility & size
  isOpen: boolean;
  panelWidth: number; // percentage (default: 28%)

  // User Preferences
  launcherPlacement: LauncherPlacement;
  floatingCorner: FloatingCorner;
  shareScreenContext: boolean;

  // Shared Chat Continuity (Panel <-> Full Page sync)
  activeThreadId: string | null;
  inputDraft: string;
  isStreaming: boolean;
  activeRunId: string | null;

  // Actions
  setIsOpen: (open: boolean) => void;
  toggleOpen: () => void;
  setPanelWidth: (width: number) => void;
  setLauncherPlacement: (placement: LauncherPlacement) => void;
  setFloatingCorner: (corner: FloatingCorner) => void;
  setShareScreenContext: (enabled: boolean) => void;
  setActiveThreadId: (id: string | null) => void;
  setInputDraft: (draft: string) => void;
  setIsStreaming: (streaming: boolean) => void;
  setActiveRunId: (runId: string | null) => void;
  openWithThread: (threadId: string) => void;
}

// Resilient storage that gracefully catches private browsing or SSR quota exceptions
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Storage unavailable or quota exceeded; silent degrade
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Silent degrade
    }
  },
};

export const useAiAssistantStore = create<AiAssistantState>()(
  persist(
    (set) => ({
      // Defaults
      isOpen: false,
      panelWidth: 28,
      launcherPlacement: "header",
      floatingCorner: "bottom-right",
      shareScreenContext: true,
      activeThreadId: null,
      inputDraft: "",
      isStreaming: false,
      activeRunId: null,

      // Actions
      setIsOpen: (isOpen) => set({ isOpen }),
      toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
      setPanelWidth: (panelWidth) => set({ panelWidth: Math.min(50, Math.max(20, panelWidth)) }),
      setLauncherPlacement: (launcherPlacement) => set({ launcherPlacement }),
      setFloatingCorner: (floatingCorner) => set({ floatingCorner }),
      setShareScreenContext: (shareScreenContext) => set({ shareScreenContext }),
      setActiveThreadId: (activeThreadId) => set({ activeThreadId }),
      setInputDraft: (inputDraft) => set({ inputDraft }),
      setIsStreaming: (isStreaming) => set({ isStreaming }),
      setActiveRunId: (activeRunId) => set({ activeRunId }),
      openWithThread: (threadId) => set({ isOpen: true, activeThreadId: threadId }),
    }),
    {
      name: "theblueprintcode-ai-assistant",
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        panelWidth: state.panelWidth,
        launcherPlacement: state.launcherPlacement,
        floatingCorner: state.floatingCorner,
        shareScreenContext: state.shareScreenContext,
        activeThreadId: state.activeThreadId,
      }),
    },
  ),
);
