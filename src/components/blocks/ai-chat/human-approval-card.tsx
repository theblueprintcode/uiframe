"use client";

import * as React from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { aiClient } from "@/lib/ai/client";
import type { ApprovalActionItem } from "@/lib/ai/types";

interface HumanApprovalCardProps {
  approval: ApprovalActionItem;
  onApprovalResolved?: (approved: boolean) => void;
}

export function HumanApprovalCard({ approval, onApprovalResolved }: HumanApprovalCardProps) {
  const [status, setStatus] = React.useState<"pending" | "approved" | "rejected">(approval.status);
  const [submitting, setSubmitting] = React.useState(false);

  const handleAction = async (approved: boolean) => {
    try {
      setSubmitting(true);
      await aiClient.sendRunApproval(approval.runId, approved);
      setStatus(approved ? "approved" : "rejected");
      toast.success(approved ? "Action approved. Agent continuing..." : "Action rejected.");
      onApprovalResolved?.(approved);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to record approval");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border-2 border-amber-500/40 bg-amber-500/5 p-3.5 text-xs shadow-xs">
      <div className="flex items-start gap-2.5">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <Icons.Shield className="size-4" />
        </div>

        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-foreground text-xs sm:text-sm">
              Approval Required: {approval.action}
            </span>
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-700 dark:text-amber-300">
              Run: {approval.runId.slice(0, 12)}
            </span>
          </div>

          <p className="text-muted-foreground text-xs leading-relaxed">{approval.description}</p>
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-end gap-2 border-amber-500/20 border-t pt-2.5">
        {status === "pending" ? (
          <>
            <Button
              size="xs"
              variant="outline"
              onClick={() => handleAction(false)}
              disabled={submitting}
              className="gap-1 border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              <Icons.Cancel className="size-3" />
              <span>Reject</span>
            </Button>

            <Button
              size="xs"
              onClick={() => handleAction(true)}
              disabled={submitting}
              className="gap-1 bg-amber-600 text-white hover:bg-amber-700"
            >
              <Icons.Check className="size-3" />
              <span>{submitting ? "Approving..." : "Approve Action"}</span>
            </Button>
          </>
        ) : (
          <span
            className={`font-semibold text-xs capitalize ${
              status === "approved" ? "text-emerald-600" : "text-destructive"
            }`}
          >
            {status === "approved" ? "✓ Approved by User" : "✕ Rejected by User"}
          </span>
        )}
      </div>
    </div>
  );
}
