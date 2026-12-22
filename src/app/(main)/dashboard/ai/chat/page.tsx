import type { Metadata } from "next";

import { AiChatPanel } from "@/components/blocks/ai-chat/ai-chat-panel";

export const metadata: Metadata = {
  title: "AI Assistant | The Blueprint Code",
  description: "Interactive chat with verifiable citations, tool activity tracking, and human-in-the-loop approvals.",
};

export default function AiChatPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-semibold text-3xl tracking-tight">AI Assistant</h1>
        <p className="mt-1 text-muted-foreground text-sm">
          Interactive conversational intelligence grounded on your vector knowledge base, featuring inline citations and
          tool activity tracking.
        </p>
      </div>
      <AiChatPanel />
    </div>
  );
}
