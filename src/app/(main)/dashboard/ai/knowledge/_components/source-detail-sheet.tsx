"use client";

import * as React from "react";

import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatFileSize } from "@/components/ui/dropzone";
import { Icons } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { aiClient } from "@/lib/ai/client";
import { useAiPermission } from "@/lib/ai/permissions";
import type { Source } from "@/lib/ai/types";

const SYSTEM_ROLES = ["Owner", "Admin", "Manager", "Developer", "Support", "Analyst", "Employee", "Compliance"];

interface SourceDetailSheetProps {
  source: Source | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSourceUpdated: () => Promise<void>;
  onSourceDeleted: () => Promise<void>;
}

export function SourceDetailSheet({
  source,
  open,
  onOpenChange,
  onSourceUpdated,
  onSourceDeleted,
}: SourceDetailSheetProps) {
  const [selectedRoles, setSelectedRoles] = React.useState<string[]>([]);
  const [savingRoles, setSavingRoles] = React.useState(false);
  const [reindexing, setReindexing] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const canDelete = useAiPermission("ai.knowledge.delete");

  React.useEffect(() => {
    if (source) {
      setSelectedRoles(source.allowedRoles || []);
    }
  }, [source]);

  if (!source) return null;

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  };

  const handleSaveRoles = async () => {
    try {
      setSavingRoles(true);
      await aiClient.updateSourceRoles(source.id, selectedRoles);
      toast.success("Document access roles updated");
      await onSourceUpdated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update roles");
    } finally {
      setSavingRoles(false);
    }
  };

  const handleReindex = async () => {
    try {
      setReindexing(true);
      await aiClient.reindexSource(source.id);
      toast.success("Source requeued for ingestion");
      await onSourceUpdated();
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reindex source");
    } finally {
      setReindexing(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await aiClient.deleteSource(source.id);
      toast.success(`Deleted "${source.name}"`);
      setDeleteDialogOpen(false);
      onOpenChange(false);
      await onSourceDeleted();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete source");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="text-left">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-[11px] uppercase">
                {source.type}
              </Badge>
              {source.scope === "platform" ? (
                <Badge
                  variant="secondary"
                  className="border-purple-500/20 bg-purple-500/10 text-[11px] text-purple-700 dark:text-purple-300"
                >
                  Platform Scope
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-[11px]">
                  Tenant Scope
                </Badge>
              )}
            </div>
            <SheetTitle className="mt-1 break-words font-semibold text-base">{source.name}</SheetTitle>
            <SheetDescription className="text-xs">
              Review ingestion status, vectorization health, and role access permissions.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-5 py-4 text-xs">
            {/* Status Alert if failed */}
            {source.status === "failed" && (
              <Alert variant="destructive" className="py-2.5">
                <Icons.AlertCircle className="size-4" />
                <AlertTitle className="font-semibold text-xs">Ingestion Error</AlertTitle>
                <AlertDescription className="mt-1 text-xs">
                  {source.error || "Failed to process document content or generate embeddings."}
                </AlertDescription>
              </Alert>
            )}

            {/* Metadata grid */}
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border/70 bg-muted/20 p-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Icons.HardDrive className="size-3.5" />
                  <span>Size</span>
                </div>
                <p className="font-semibold">{formatFileSize(source.sizeBytes)}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Icons.Tag className="size-3.5" />
                  <span>Status</span>
                </div>
                <div className="flex items-center gap-1.5 font-semibold capitalize">
                  {source.status === "ready" && <Icons.CheckCircle className="size-3.5 text-emerald-500" />}
                  {source.status === "processing" && <Icons.Loading className="size-3.5 animate-spin text-sky-500" />}
                  {source.status === "queued" && <Icons.Clock className="size-3.5 text-muted-foreground" />}
                  {source.status === "failed" && <Icons.AlertCircle className="size-3.5 text-destructive" />}
                  <span>{source.status}</span>
                </div>
              </div>

              <div className="col-span-2 space-y-1">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Icons.Calendar className="size-3.5" />
                  <span>Created Date</span>
                </div>
                <p className="font-mono text-[11px]">{new Date(source.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <Separator />

            {/* Allowed Roles Editor */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Icons.Shield className="size-4 text-primary" />
                  <span className="font-semibold text-sm">Allowed Team Roles</span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {selectedRoles.length === 0 ? "All roles allowed" : `${selectedRoles.length} selected`}
                </span>
              </div>

              <p className="text-muted-foreground text-xs">
                Restrict who can retrieve or see answers derived from this document. If none are selected, all tenant
                members have access.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {SYSTEM_ROLES.map((role) => (
                  <div
                    key={role}
                    className="flex items-center gap-2 rounded-md border border-border/60 bg-card p-2 transition-colors hover:bg-muted/50"
                  >
                    <Checkbox
                      id={`detail-role-${role}`}
                      checked={selectedRoles.includes(role)}
                      onCheckedChange={() => toggleRole(role)}
                      disabled={savingRoles}
                    />
                    <Label htmlFor={`detail-role-${role}`} className="cursor-pointer font-normal text-xs">
                      {role}
                    </Label>
                  </div>
                ))}
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={handleSaveRoles}
                disabled={savingRoles}
                className="mt-2 w-full"
              >
                {savingRoles ? "Saving Roles..." : "Save Role Restrictions"}
              </Button>
            </div>

            <Separator />

            {/* Action Buttons */}
            {canDelete && (
              <div className="space-y-2 pt-1">
                <span className="block font-semibold text-muted-foreground text-xs">Document Actions</span>

                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    onClick={handleReindex}
                    disabled={reindexing || source.status === "processing"}
                    className="justify-start gap-2"
                  >
                    <Icons.RotateCcw className={`size-3.5 ${reindexing ? "animate-spin" : ""}`} />
                    <span>Reindex & Reprocess Document</span>
                  </Button>

                  <Button
                    variant="destructive"
                    onClick={() => setDeleteDialogOpen(true)}
                    className="justify-start gap-2 border border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive"
                  >
                    <Icons.Trash className="size-3.5" />
                    <span>Delete Document Permanently</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Source Document</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong className="text-foreground">{source.name}</strong>? Its indexed
              vectors and embeddings will be removed immediately from the knowledge base.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete Source"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
