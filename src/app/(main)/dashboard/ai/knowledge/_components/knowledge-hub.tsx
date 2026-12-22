"use client";

import * as React from "react";

import { Icons } from "@/components/ui/icon";
import { aiClient } from "@/lib/ai/client";
import { useAiPageContext } from "@/lib/ai/context";
import { useAiPermission } from "@/lib/ai/permissions";
import type { Collection } from "@/lib/ai/types";

import { CollectionsSidebar } from "./collections-sidebar";
import { CreditsStrip } from "./credits-strip";
import { SourcesTable } from "./sources-table";

export function KnowledgeHub() {
  const [collections, setCollections] = React.useState<Collection[]>([]);
  const [selectedCollectionId, setSelectedCollectionId] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  const canRead = useAiPermission("ai.knowledge.read");

  const selectedCollection = collections.find((c) => c.id === selectedCollectionId) ?? collections[0] ?? null;

  useAiPageContext(
    loading || !selectedCollection
      ? null
      : {
          page: "knowledge",
          title: "Knowledge Base",
          entity: { type: "collection", id: selectedCollection.id, name: selectedCollection.name },
          filters: { totalCollections: collections.length, scope: selectedCollection.scope },
          metadata: { sourceCount: selectedCollection.sourceCount },
        },
  );

  const fetchCollections = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await aiClient.listCollections();
      setCollections(res);
      if (res.length > 0 && !selectedCollectionId) {
        setSelectedCollectionId(res[0].id);
      }
    } catch (err) {
      console.error("Failed to fetch collections:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedCollectionId]);

  React.useEffect(() => {
    if (canRead) {
      void fetchCollections();
    }
  }, [canRead, fetchCollections]);

  // Permission Gating: ai.knowledge.read
  if (!canRead) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/80 bg-card p-12 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Icons.Lock className="size-7" />
        </div>
        <h2 className="font-semibold text-lg tracking-tight">Access Restricted</h2>
        <p className="mt-1 max-w-md text-muted-foreground text-sm">
          You do not have permission to view the Knowledge Base (
          <code className="font-mono text-foreground text-xs">ai.knowledge.read</code> required). Please request access
          from your organization administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Credits Balance Strip */}
      <CreditsStrip onRefreshTrigger={fetchCollections} />

      {/* Main Hub Body: Collections Sidebar + Sources View */}
      <div className="flex min-h-[620px] flex-col items-stretch gap-5 lg:flex-row">
        {/* Collections List Panel */}
        <CollectionsSidebar
          collections={collections}
          selectedCollectionId={selectedCollection?.id || null}
          onSelectCollection={(id) => setSelectedCollectionId(id)}
          onRefreshCollections={fetchCollections}
          loading={loading}
        />

        {/* Sources Detail Area */}
        <div className="flex min-w-0 flex-1 flex-col justify-start rounded-xl border border-border/80 bg-card p-4 sm:p-5">
          {selectedCollection ? (
            <SourcesTable
              key={selectedCollection.id}
              collectionId={selectedCollection.id}
              collectionName={selectedCollection.name}
              onSourceCountChanged={fetchCollections}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-12 text-center text-muted-foreground">
              <Icons.FolderOpen className="mb-2 size-10 text-muted-foreground/30" />
              <p className="font-medium text-sm">No Collection Selected</p>
              <p className="mt-1 text-muted-foreground/80 text-xs">
                Select or create a collection on the left to inspect its sources.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
