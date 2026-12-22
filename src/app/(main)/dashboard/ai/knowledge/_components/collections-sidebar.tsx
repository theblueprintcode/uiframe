"use client";

import * as React from "react";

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icons } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { aiClient } from "@/lib/ai/client";
import { useAiPermission } from "@/lib/ai/permissions";
import type { Collection } from "@/lib/ai/types";
import { cn } from "@/lib/utils";

interface CollectionsSidebarProps {
  collections: Collection[];
  selectedCollectionId: string | null;
  onSelectCollection: (id: string) => void;
  onRefreshCollections: () => Promise<void>;
  loading?: boolean;
}

export function CollectionsSidebar({
  collections,
  selectedCollectionId,
  onSelectCollection,
  onRefreshCollections,
  loading = false,
}: CollectionsSidebarProps) {
  const [search, setSearch] = React.useState("");
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [createName, setCreateName] = React.useState("");
  const [createDesc, setCreateDesc] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  const [renameDialogOpen, setRenameDialogOpen] = React.useState(false);
  const [targetCollection, setTargetCollection] = React.useState<Collection | null>(null);
  const [renameName, setRenameName] = React.useState("");
  const [renameDesc, setRenameDesc] = React.useState("");
  const [renaming, setRenaming] = React.useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const canUpload = useAiPermission("ai.knowledge.upload");
  const canDelete = useAiPermission("ai.knowledge.delete");

  const filtered = React.useMemo(() => {
    if (!search.trim()) return collections;
    const q = search.toLowerCase();
    return collections.filter((c) => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q));
  }, [collections, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim()) return;

    try {
      setCreating(true);
      const created = await aiClient.createCollection({
        name: createName.trim(),
        description: createDesc.trim() || undefined,
      });
      toast.success(`Created collection "${created.name}"`);
      setCreateDialogOpen(false);
      setCreateName("");
      setCreateDesc("");
      await onRefreshCollections();
      onSelectCollection(created.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create collection");
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCollection || !renameName.trim()) return;

    try {
      setRenaming(true);
      const updated = await aiClient.renameCollection(targetCollection.id, {
        name: renameName.trim(),
        description: renameDesc.trim() || undefined,
      });
      toast.success(`Renamed to "${updated.name}"`);
      setRenameDialogOpen(false);
      await onRefreshCollections();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to rename collection");
    } finally {
      setRenaming(false);
    }
  };

  const handleDelete = async () => {
    if (!targetCollection) return;

    try {
      setDeleting(true);
      await aiClient.deleteCollection(targetCollection.id);
      toast.success(`Deleted collection "${targetCollection.name}"`);
      setDeleteDialogOpen(false);
      await onRefreshCollections();

      // If deleted was currently selected, select another
      if (selectedCollectionId === targetCollection.id) {
        const remaining = collections.filter((c) => c.id !== targetCollection.id);
        if (remaining.length > 0) {
          onSelectCollection(remaining[0].id);
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete collection");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex h-full w-full shrink-0 flex-col rounded-xl border border-border/80 bg-card p-3 lg:w-72 xl:w-80">
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <Icons.Folder className="size-4 text-primary" />
          <h2 className="font-semibold text-sm">Collections</h2>
          <Badge variant="secondary" className="px-1.5 py-0 font-mono text-[11px]">
            {collections.length}
          </Badge>
        </div>

        {canUpload && (
          <Button
            size="xs"
            variant="outline"
            onClick={() => setCreateDialogOpen(true)}
            className="h-7 gap-1 px-2 text-xs"
          >
            <Icons.Plus className="size-3.5" />
            <span>New</span>
          </Button>
        )}
      </div>

      <div className="relative mb-2">
        <Icons.Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Filter collections..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8 rounded-lg pl-8 text-xs"
        />
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
        {loading && collections.length === 0 ? (
          <div className="space-y-2 py-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-16 animate-pulse rounded-lg bg-muted/40" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-6 text-center text-muted-foreground text-xs">
            <Icons.FolderAdd className="mb-2 size-8 text-muted-foreground/40" />
            <p>No collections found</p>
            {canUpload && (
              <Button variant="link" size="xs" onClick={() => setCreateDialogOpen(true)} className="mt-1">
                Create one now
              </Button>
            )}
          </div>
        ) : (
          filtered.map((collection) => {
            const isSelected = collection.id === selectedCollectionId;
            return (
              <div
                key={collection.id}
                className={cn(
                  "group relative flex w-full flex-col rounded-lg border p-2.5 text-left transition-all",
                  isSelected
                    ? "border-primary/50 bg-primary/5 shadow-xs"
                    : "border-transparent bg-transparent hover:border-border hover:bg-muted/40",
                )}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectCollection(collection.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded text-left outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <span className="truncate font-medium text-xs sm:text-sm">{collection.name}</span>
                    {collection.scope === "platform" && (
                      <Badge
                        variant="secondary"
                        className="border-purple-500/20 bg-purple-500/10 px-1 py-0 text-[10px] text-purple-700 dark:text-purple-300"
                      >
                        <Icons.Shield className="mr-0.5 size-2.5" />
                        Platform
                      </Badge>
                    )}
                  </button>

                  {canDelete && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={(e) => e.stopPropagation()}
                          className="size-6 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100"
                        >
                          <Icons.MoreVertical className="size-3.5" />
                          <span className="sr-only">Collection actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            setTargetCollection(collection);
                            setRenameName(collection.name);
                            setRenameDesc(collection.description || "");
                            setRenameDialogOpen(true);
                          }}
                        >
                          <Icons.Pencil className="mr-2 size-3.5" />
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            setTargetCollection(collection);
                            setDeleteDialogOpen(true);
                          }}
                          className="text-destructive focus:text-destructive"
                        >
                          <Icons.Trash className="mr-2 size-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                {collection.description && (
                  <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">{collection.description}</p>
                )}

                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground/80">
                  <span>
                    {collection.sourceCount} {collection.sourceCount === 1 ? "source" : "sources"}
                  </span>
                  <span>{new Date(collection.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Collection Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle>Create Collection</DialogTitle>
              <DialogDescription>
                Collections group related documents and knowledge for agent retrieval.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="col-name">Collection Name</Label>
                <Input
                  id="col-name"
                  placeholder="e.g., SOC2 & Compliance Documentation"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="col-desc">Description (optional)</Label>
                <Textarea
                  id="col-desc"
                  placeholder="What knowledge or guidelines are stored in this collection?"
                  value={createDesc}
                  onChange={(e) => setCreateDesc(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)} disabled={creating}>
                Cancel
              </Button>
              <Button type="submit" disabled={creating || !createName.trim()}>
                {creating ? "Creating..." : "Create Collection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Rename Dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleRename}>
            <DialogHeader>
              <DialogTitle>Rename Collection</DialogTitle>
              <DialogDescription>Update the title or description for this collection.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="rename-name">Collection Name</Label>
                <Input id="rename-name" value={renameName} onChange={(e) => setRenameName(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rename-desc">Description</Label>
                <Textarea
                  id="rename-desc"
                  value={renameDesc}
                  onChange={(e) => setRenameDesc(e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRenameDialogOpen(false)} disabled={renaming}>
                Cancel
              </Button>
              <Button type="submit" disabled={renaming || !renameName.trim()}>
                {renaming ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Collection</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong className="text-foreground">{targetCollection?.name}</strong>? All{" "}
              {targetCollection?.sourceCount || 0} associated sources will also be permanently removed.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete Collection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
