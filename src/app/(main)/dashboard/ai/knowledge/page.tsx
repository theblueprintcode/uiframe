import type { Metadata } from "next";

import { KnowledgeHub } from "./_components/knowledge-hub";

export const metadata: Metadata = {
  title: "Knowledge Base | The Blueprint Code",
  description: "Build and manage multi-tenant domain knowledge, vector collections, and document-level role access.",
};

export default function KnowledgePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-semibold text-3xl tracking-tight">Knowledge Base</h1>
        <p className="mt-1 text-muted-foreground text-sm">
          NotebookLM-style Knowledge Hub: manage vector collections, file ingestion pipelines, and document-level role
          access.
        </p>
      </div>
      <KnowledgeHub />
    </div>
  );
}
