"use client";

import { useState } from "react";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createQueueGroup, deleteQueueGroup, type QueueGroup, updateQueueGroup } from "@/lib/api/queues";

interface GroupDraft {
  slug: string;
  name: string;
  description: string;
  concurrency: string;
  rateLimitMax: string;
  rateLimitDurationMs: string;
  paused: boolean;
  isActive: boolean;
}

const emptyDraft: GroupDraft = {
  slug: "",
  name: "",
  description: "",
  concurrency: "",
  rateLimitMax: "",
  rateLimitDurationMs: "",
  paused: false,
  isActive: true,
};

const toDraft = (group: QueueGroup): GroupDraft => ({
  slug: group.slug,
  name: group.name,
  description: group.description ?? "",
  concurrency: group.concurrency?.toString() ?? "",
  rateLimitMax: group.rateLimitMax?.toString() ?? "",
  rateLimitDurationMs: group.rateLimitDurationMs?.toString() ?? "",
  paused: group.paused,
  isActive: group.isActive,
});

/** Blank inputs mean "inherit the global default", which the API models as null. */
const optionalNumber = (value: string): number | null => {
  const trimmed = value.trim();
  return trimmed === "" ? null : Number(trimmed);
};

export function QueueGroupsManager({
  groups,
  onChange,
}: {
  groups: QueueGroup[];
  onChange: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<QueueGroup | null>(null);
  const [draft, setDraft] = useState<GroupDraft>(emptyDraft);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setDraft(emptyDraft);
    setOpen(true);
  };

  const openEdit = (group: QueueGroup) => {
    setEditing(group);
    setDraft(toDraft(group));
    setOpen(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const body = {
        name: draft.name,
        description: draft.description || null,
        concurrency: optionalNumber(draft.concurrency),
        rateLimitMax: optionalNumber(draft.rateLimitMax),
        rateLimitDurationMs: optionalNumber(draft.rateLimitDurationMs),
        paused: draft.paused,
        isActive: draft.isActive,
      };

      if (editing) {
        await updateQueueGroup(editing.id, body);
        toast.success(`Group "${draft.name}" updated`);
      } else {
        await createQueueGroup({ ...body, slug: draft.slug });
        toast.success(`Group "${draft.name}" created`);
      }
      setOpen(false);
      await onChange();
    } catch (error) {
      toast.error(`Could not save the group: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (group: QueueGroup) => {
    try {
      await deleteQueueGroup(group.id);
      toast.success(`Group "${group.name}" deleted`);
      await onChange();
    } catch (error) {
      toast.error(`Could not delete the group: ${(error as Error).message}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="font-medium text-sm">Groups</h4>
          <p className="text-muted-foreground text-xs">
            Each group is a lane that runs in parallel with the main lane and with every other group.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Group
        </Button>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-md border border-dashed p-6 text-center text-muted-foreground text-sm">
          No groups yet. Every job runs on the main lane.
        </p>
      ) : (
        <div className="divide-y rounded-md border">
          {groups.map((group) => (
            <div key={group.id} className="flex items-center justify-between gap-4 p-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium text-sm">{group.name}</span>
                  <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{group.slug}</code>
                  {!group.isActive && <Badge variant="outline">Inactive</Badge>}
                  {group.paused && <Badge variant="secondary">Paused</Badge>}
                </div>
                <p className="mt-0.5 text-muted-foreground text-xs">
                  Concurrency {group.concurrency ?? "inherited"}
                  {group.rateLimitMax ? ` · ${group.rateLimitMax} per ${group.rateLimitDurationMs ?? 1000}ms` : ""}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button size="icon" variant="ghost" onClick={() => openEdit(group)}>
                  <Pencil className="h-4 w-4" />
                  <span className="sr-only">Edit {group.name}</span>
                </Button>
                <Button size="icon" variant="ghost" onClick={() => void remove(group)}>
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete {group.name}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit group" : "New group"}</DialogTitle>
            <DialogDescription>
              Producers route work here with <code>{"enqueue(job, data, { group: slug })"}</code>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="group-slug">Slug</Label>
              <Input
                id="group-slug"
                value={draft.slug}
                disabled={editing !== null}
                placeholder="reports"
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
              />
              <p className="text-muted-foreground text-xs">
                Lowercase letters, numbers and hyphens. Fixed once created, since producers reference it.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="group-name">Name</Label>
              <Input
                id="group-name"
                value={draft.name}
                placeholder="Reports"
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="group-description">Description</Label>
              <Textarea
                id="group-description"
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="group-concurrency">Concurrency</Label>
                <Input
                  id="group-concurrency"
                  inputMode="numeric"
                  placeholder="inherit"
                  value={draft.concurrency}
                  onChange={(e) => setDraft({ ...draft, concurrency: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="group-rate-max">Rate limit</Label>
                <Input
                  id="group-rate-max"
                  inputMode="numeric"
                  placeholder="inherit"
                  value={draft.rateLimitMax}
                  onChange={(e) => setDraft({ ...draft, rateLimitMax: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="group-rate-window">Window (ms)</Label>
                <Input
                  id="group-rate-window"
                  inputMode="numeric"
                  placeholder="inherit"
                  value={draft.rateLimitDurationMs}
                  onChange={(e) => setDraft({ ...draft, rateLimitDurationMs: e.target.value })}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <Label htmlFor="group-active">Active</Label>
                <p className="text-muted-foreground text-xs">
                  Inactive groups stop getting a lane; their jobs fall back to main.
                </p>
              </div>
              <Switch
                id="group-active"
                checked={draft.isActive}
                onCheckedChange={(checked) => setDraft({ ...draft, isActive: checked })}
              />
            </div>

            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <Label htmlFor="group-paused">Paused</Label>
                <p className="text-muted-foreground text-xs">Keeps accepting jobs, but runs none until resumed.</p>
              </div>
              <Switch
                id="group-paused"
                checked={draft.paused}
                onCheckedChange={(checked) => setDraft({ ...draft, paused: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void save()} disabled={saving || !draft.name || !draft.slug}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
