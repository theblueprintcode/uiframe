"use client";

import * as React from "react";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useIsLg } from "@/hooks/use-lg";
import { AiPageContextProvider } from "@/lib/ai/context";
import { useAiPermission } from "@/lib/ai/permissions";
import { useAiAssistantStore } from "@/stores/ai-assistant-store";

import { DockedAssistantPanel } from "./docked-assistant-panel";
import { FloatingAssistantLauncher } from "./floating-assistant-launcher";

export function DashboardAiShell({ children }: { children: React.ReactNode }) {
  return (
    <AiPageContextProvider>
      <DashboardAiShellInner>{children}</DashboardAiShellInner>
    </AiPageContextProvider>
  );
}

function DashboardAiShellInner({ children }: { children: React.ReactNode }) {
  const isLg = useIsLg();
  const canUseChat = useAiPermission("ai.agent.use");
  const isOpen = useAiAssistantStore((s) => s.isOpen);
  const setIsOpen = useAiAssistantStore((s) => s.setIsOpen);
  const toggleOpen = useAiAssistantStore((s) => s.toggleOpen);
  const panelWidth = useAiAssistantStore((s) => s.panelWidth);
  const setPanelWidth = useAiAssistantStore((s) => s.setPanelWidth);

  // Global keyboard shortcut listener: Cmd/Ctrl+Shift+J everywhere
  React.useEffect(() => {
    if (!canUseChat) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "j") {
        e.preventDefault();
        toggleOpen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canUseChat, toggleOpen]);

  // Autofocus composer textarea when panel opens
  React.useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        const composer = document.querySelector<HTMLTextAreaElement>("textarea[data-ai-composer]");
        composer?.focus();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!canUseChat) {
    return (
      <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">
        {children}
      </div>
    );
  }

  // Desktop view (>= 1024px): Resizable panels pushing content
  if (isLg) {
    return (
      <div className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
        <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
          <ResizablePanel defaultSize={isOpen ? 100 - panelWidth : 100} minSize={40}>
            <div className="h-full w-full overflow-y-auto overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">
              {children}
            </div>
          </ResizablePanel>

          {isOpen && (
            <>
              <ResizableHandle withHandle className="transition-colors hover:bg-primary/20" />
              <ResizablePanel
                defaultSize={panelWidth}
                minSize={22}
                maxSize={48}
                onResize={(size) => setPanelWidth(typeof size === "number" ? size : size.asPercentage)}
                className="transition-[width] ease-out"
              >
                <DockedAssistantPanel />
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
        <FloatingAssistantLauncher />
      </div>
    );
  }

  // Mobile / Tablet view (< 1024px): Sheet drawer overlay
  return (
    <div className="relative min-h-0 min-w-0 flex-1 overflow-x-hidden">
      <div className="h-full w-full overflow-y-auto overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">
        {children}
      </div>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="right" className="w-full p-0 sm:max-w-md [&>button]:hidden">
          <SheetTitle className="sr-only">AI Assistant</SheetTitle>
          <DockedAssistantPanel onClose={() => setIsOpen(false)} />
        </SheetContent>
      </Sheet>

      <FloatingAssistantLauncher />
    </div>
  );
}
