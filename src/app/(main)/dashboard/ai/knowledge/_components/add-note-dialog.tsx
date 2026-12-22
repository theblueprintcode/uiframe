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
import { Icons } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { aiClient } from "@/lib/ai/client";

const SYSTEM_ROLES = ["Owner", "Admin", "Manager", "Developer", "Support", "Analyst", "Employee", "Compliance"];

interface AddNoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collectionId: string;
  onSuccess: () => Promise<void>;
}

export function AddNoteDialog({ open, onOpenChange, collectionId, onSuccess }: AddNoteDialogProps) {
  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [selectedRoles, setSelectedRoles] = React.useState<string[]>([]);
  const [restrictRoles, setRestrictRoles] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setTitle("");
      setContent("");
      setSelectedRoles([]);
      setRestrictRoles(false);
      setSubmitting(false);
    }
  }, [open]);

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Please enter a note title and content");
      return;
    }

    try {
      setSubmitting(true);
      const rolesPayload = restrictRoles ? selectedRoles : undefined;
      await aiClient.createNoteSource(collectionId, {
        title: title.trim(),
        content: content.trim(),
        allowedRoles: rolesPayload,
      });

      toast.success(`Note "${title.trim()}" added to ingestion queue`);
      await onSuccess();
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create note");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Icons.Note className="size-4 text-amber-500" />
              Add Text Note
            </DialogTitle>
            <DialogDescription>
              Paste guidelines, snippets, or internal instructions to index directly into this collection.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="note-title">Title</Label>
              <Input
                id="note-title"
                placeholder="e.g., Incident Escalation Contacts & On-Call Policy"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="note-content">Note Content</Label>
              <Textarea
                id="note-content"
                placeholder="Paste or write markdown, policy rules, or notes here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                className="font-mono text-xs leading-relaxed"
                required
              />
            </div>

            {/* Document Access Gating */}
            <div className="space-y-2.5 rounded-lg border border-border/70 bg-muted/20 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icons.Shield className="size-4 text-primary" />
                  <span className="font-medium text-xs sm:text-sm">Document-Level Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="restrict-note-roles"
                    checked={restrictRoles}
                    onCheckedChange={(checked) => setRestrictRoles(Boolean(checked))}
                    disabled={submitting}
                  />
                  <Label htmlFor="restrict-note-roles" className="cursor-pointer font-normal text-xs">
                    Restrict to specific roles
                  </Label>
                </div>
              </div>

              {restrictRoles ? (
                <div className="pt-1">
                  <p className="mb-2 text-[11px] text-muted-foreground">
                    Select which team roles are allowed to access and retrieve from this note:
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {SYSTEM_ROLES.map((role) => (
                      <div
                        key={role}
                        className="flex items-center gap-2 rounded-md border border-border/60 bg-card p-1.5 text-xs transition-colors hover:bg-muted/50"
                      >
                        <Checkbox
                          id={`note-role-${role}`}
                          checked={selectedRoles.includes(role)}
                          onCheckedChange={() => toggleRole(role)}
                          disabled={submitting}
                        />
                        <Label htmlFor={`note-role-${role}`} className="cursor-pointer font-normal text-xs">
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
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || !title.trim() || !content.trim()}>
              {submitting ? "Saving..." : "Save Note"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
