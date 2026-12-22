"use client";

import * as React from "react";

import { toast } from "sonner";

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
import { Dropzone, type FileWithMeta } from "@/components/ui/dropzone";
import { Icons } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { aiClient } from "@/lib/ai/client";

const SYSTEM_ROLES = ["Owner", "Admin", "Manager", "Developer", "Support", "Analyst", "Employee", "Compliance"];

interface UploadSourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collectionId: string;
  onSuccess: () => Promise<void>;
}

export function UploadSourceDialog({ open, onOpenChange, collectionId, onSuccess }: UploadSourceDialogProps) {
  const [files, setFiles] = React.useState<FileWithMeta[]>([]);
  const [selectedRoles, setSelectedRoles] = React.useState<string[]>([]);
  const [restrictRoles, setRestrictRoles] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);

  // Reset state when opened
  React.useEffect(() => {
    if (open) {
      setFiles([]);
      setSelectedRoles([]);
      setRestrictRoles(false);
      setUploading(false);
    }
  }, [open]);

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  };

  const handleUploadAll = async () => {
    const validFiles = files.filter((f) => f.status === "idle");
    if (validFiles.length === 0) {
      toast.error("Please add at least one valid file to upload");
      return;
    }

    setUploading(true);
    let successCount = 0;
    const rolesPayload = restrictRoles ? selectedRoles : [];

    for (const item of validFiles) {
      // Mark file as uploading
      setFiles((curr) => curr.map((f) => (f.id === item.id ? { ...f, status: "uploading", progress: 0 } : f)));

      try {
        await aiClient.uploadFileSource(collectionId, item.file, rolesPayload, (progress) => {
          setFiles((curr) => curr.map((f) => (f.id === item.id ? { ...f, progress } : f)));
        });

        setFiles((curr) => curr.map((f) => (f.id === item.id ? { ...f, status: "done", progress: 100 } : f)));
        successCount++;
      } catch (err) {
        setFiles((curr) =>
          curr.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: "error",
                  error: err instanceof Error ? err.message : "Upload failed",
                }
              : f,
          ),
        );
      }
    }

    setUploading(false);

    if (successCount > 0) {
      toast.success(
        `Successfully uploaded ${successCount} ${successCount === 1 ? "file" : "files"} to ingestion queue`,
      );
      await onSuccess();
      // Close dialog if all succeeded
      if (successCount === validFiles.length) {
        onOpenChange(false);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Upload Knowledge Documents</DialogTitle>
          <DialogDescription>
            Files will be queued for text extraction, chunking, and vector embedding.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Dropzone Container */}
          <Dropzone files={files} onFilesChange={setFiles} disabled={uploading} maxSizeMB={50} />

          {/* Document Access Gating */}
          <div className="space-y-2.5 rounded-lg border border-border/70 bg-muted/20 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icons.Shield className="size-4 text-primary" />
                <span className="font-medium text-xs sm:text-sm">Document-Level Access</span>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="restrict-roles"
                  checked={restrictRoles}
                  onCheckedChange={(checked) => setRestrictRoles(Boolean(checked))}
                  disabled={uploading}
                />
                <Label htmlFor="restrict-roles" className="cursor-pointer font-normal text-xs">
                  Restrict to specific roles
                </Label>
              </div>
            </div>

            {restrictRoles ? (
              <div className="pt-1">
                <p className="mb-2 text-[11px] text-muted-foreground">
                  Select which team roles are allowed to access and retrieve from these sources:
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SYSTEM_ROLES.map((role) => (
                    <div
                      key={role}
                      className="flex items-center gap-2 rounded-md border border-border/60 bg-card p-1.5 text-xs transition-colors hover:bg-muted/50"
                    >
                      <Checkbox
                        id={`upload-role-${role}`}
                        checked={selectedRoles.includes(role)}
                        onCheckedChange={() => toggleRole(role)}
                        disabled={uploading}
                      />
                      <Label htmlFor={`upload-role-${role}`} className="cursor-pointer font-normal text-xs">
                        {role}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Default: Accessible to <strong>all roles</strong> within this tenant.
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={uploading}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleUploadAll}
            disabled={uploading || files.filter((f) => f.status === "idle").length === 0}
            className="gap-1.5"
          >
            <Icons.Upload className="size-3.5" />
            {uploading ? "Ingesting..." : "Upload & Enqueue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
