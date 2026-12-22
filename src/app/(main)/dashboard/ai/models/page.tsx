"use client";

import * as React from "react";

import { Icons } from "@/components/ui/icon";
import { Separator } from "@/components/ui/separator";
import { aiClient } from "@/lib/ai/client";
import { useAiPermission } from "@/lib/ai/permissions";
import type { AiModelsResponse, AiProvider } from "@/lib/ai/types";

import { ProviderCard } from "./_components/provider-card";

export default function AiModelsPage() {
  const canManage = useAiPermission("ai.settings.manage");
  const [providers, setProviders] = React.useState<AiProvider[]>([]);
  const [modelsData, setModelsData] = React.useState<AiModelsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);

  const loadData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [fetchedProviders, fetchedModels] = await Promise.all([aiClient.getProviders(), aiClient.getModels()]);
      setProviders(fetchedProviders);
      setModelsData(fetchedModels);
    } catch (err) {
      console.error("Failed to load providers & models:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (canManage) {
      void loadData();
    }
  }, [canManage, loadData]);

  if (!canManage) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/80 bg-card p-12 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Icons.Lock className="size-6" />
        </div>
        <h3 className="font-semibold text-base">Permission Required</h3>
        <p className="mt-1 max-w-sm text-muted-foreground text-xs">
          You need the <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">ai.settings.manage</code>{" "}
          permission to view or configure organization AI model keys and endpoints.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="font-medium text-lg">Models & Provider Keys</h3>
        <p className="text-muted-foreground text-sm">
          Bring Your Own Key (BYOK) credential management, model endpoint routing, and latency verification.
        </p>
      </div>
      <Separator />

      {/* Callout Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-foreground text-xs">
        <Icons.Sparkles className="mt-0.5 size-5 shrink-0 text-primary" />
        <div className="space-y-1">
          <span className="block font-semibold">Bring Your Own Key (BYOK) Governance</span>
          <p className="text-muted-foreground leading-relaxed">
            Inference calls configured with your organization's own API keys{" "}
            <strong>do not consume platform credits</strong>. If no key is configured for a provider, queries seamlessly
            route through the platform's shared infrastructure.
          </p>
        </div>
      </div>

      {/* Provider Cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl border border-border/50 bg-muted/20" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {providers.map((p) => {
            const m = modelsData?.providers.find((item) => item.id === p.id);
            return <ProviderCard key={p.id} provider={p} models={m} onRefresh={loadData} canManage={canManage} />;
          })}
        </div>
      )}
    </div>
  );
}
