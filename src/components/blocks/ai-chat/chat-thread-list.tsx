"use client";

import * as React from "react";

import { toast } from "sonner";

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
import { aiClient } from "@/lib/ai/client";
import type { ChatThread } from "@/lib/ai/types";
import { cn } from "@/lib/utils";

interface ChatThreadListProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewThread: () => Promise<void>;
  onRefreshThreads: () => Promise<void>;
  loading?: boolean;
}

export function ChatThreadList({
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  onRefreshThreads,
  loading = false,
}: ChatThreadListProps) {
  const [search, setSearch] = React.useState("");
  const [renameDialogOpen, setRenameDialogOpen] = React.useState(false);
  const [targetThread, setTargetThread] = React.useState<ChatThread | null>(null);
  const [newTitle, setNewTitle] = React.useState("");
  const [renaming, setRenaming] = React.useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const filtered = React.useMemo(() => {
    if (!search.trim()) return threads;
    const q = search.toLowerCase();
    return threads.filter((t) => t.title.toLowerCase().includes(q));
  }, [threads, search]);

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetThread || !newTitle.trim()) return;

    try {
      setRenaming(true);
      await aiClient.renameThread(targetThread.id, newTitle.trim());
      toast.success("Thread renamed");
      setRenameDialogOpen(false);
      await onRefreshThreads();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to rename thread");
    } finally {
      setRenaming(false);
    }
  };

  const handleDelete = async () => {
    if (!targetThread) return;

    try {
      setDeleting(true);
      await aiClient.deleteThread(targetThread.id);
      toast.success("Conversation deleted");
      setDeleteDialogOpen(false);
      await onRefreshThreads();

      if (activeThreadId === targetThread.id) {
        const remaining = threads.filter((t) => t.id !== targetThread.id);
        if (remaining.length > 0) {
          onSelectThread(remaining[0].id);
        } else {
          await onNewThread();
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete thread");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex h-full w-full shrink-0 flex-col rounded-xl border border-border/80 bg-card p-3 lg:w-72 xl:w-80">
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <Icons.Message className="size-4 text-primary" />
          <h2 className="font-semibold text-sm">Conversations</h2>
        </div>

        <Button size="xs" variant="outline" onClick={onNewThread} className="h-7 gap-1 px-2 text-xs">
          <Icons.Plus className="size-3.5" />
          <span>New</span>
        </Button>
      </div>

      <div className="relative mb-2">
        <Icons.Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search threads..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8 rounded-lg pl-8 text-xs"
        />
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
        {loading && threads.length === 0 ? (
          <div className="space-y-2 py-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-lg bg-muted/40" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-6 text-center text-muted-foreground text-xs">
            <Icons.MessageAdd className="mb-2 size-8 text-muted-foreground/40" />
            <p>No conversations found</p>
            <Button variant="link" size="xs" onClick={onNewThread} className="mt-1">
              Start a new chat
            </Button>
          </div>
        ) : (
          filtered.map((thread) => {
            const isActive = thread.id === activeThreadId;
            return (
              <div
                key={thread.id}
                className={cn(
                  "group relative flex w-full items-center justify-between rounded-lg border p-2 text-left transition-all",
                  isActive
                    ? "border-primary/50 bg-primary/5 font-medium shadow-xs"
                    : "border-transparent text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground",
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  className="flex min-w-0 flex-1 cursor-pointer flex-col rounded pr-2 text-left outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <p className="truncate text-xs sm:text-[13px]">{thread.title}</p>
                  <span className="font-mono text-[10px] text-muted-foreground/70">
                    {new Date(thread.updatedAt).toLocaleDateString()}
                  </span>
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={(e) => e.stopPropagation()}
                      className="size-6 shrink-0 text-muted-foreground opacity-0 hover:text-foreground group-hover:opacity-100"
                    >
                      <Icons.MoreVertical className="size-3" />
                      <span className="sr-only">Thread options</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-36">
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        setTargetThread(thread);
                        setNewTitle(thread.title);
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
                        setTargetThread(thread);
                        setDeleteDialogOpen(true);
                      }}
                      className="text-destructive focus:text-destructive"
                    >
                      <Icons.Trash className="mr-2 size-3.5" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })
        )}
      </div>

      {/* Rename Dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleRename}>
            <DialogHeader>
              <DialogTitle>Rename Conversation</DialogTitle>
              <DialogDescription>Change the title of this conversation thread.</DialogDescription>
            </DialogHeader>

            <div className="py-4">
              <Label htmlFor="thread-title">Conversation Title</Label>
              <Input
                id="thread-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="mt-2"
                required
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRenameDialogOpen(false)} disabled={renaming}>
                Cancel
              </Button>
              <Button type="submit" disabled={renaming || !newTitle.trim()}>
                {renaming ? "Saving..." : "Save Title"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Conversation</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong className="text-foreground">{targetThread?.title}</strong>? All
              messages and citation history will be lost.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete Chat"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
