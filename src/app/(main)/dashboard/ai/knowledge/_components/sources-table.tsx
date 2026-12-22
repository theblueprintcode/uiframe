"use client";

import * as React from "react";

import { type PaginationState, type RowSelectionState, type SortingState, useTable } from "@tanstack/react-table";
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
import { Icons } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { aiClient } from "@/lib/ai/client";
import { useAiPermission } from "@/lib/ai/permissions";
import type { Source, SourceStatus, SourceType } from "@/lib/ai/types";
import { dataTableFeatures } from "@/lib/data-table-features";

import { AddNoteDialog } from "./add-note-dialog";
import { SourceDetailSheet } from "./source-detail-sheet";
import { createSourcesColumns } from "./sources-columns";
import { UploadSourceDialog } from "./upload-source-dialog";

interface SourcesTableProps {
  collectionId: string;
  collectionName: string;
  onSourceCountChanged?: () => Promise<void>;
}

export function SourcesTable({ collectionId, collectionName, onSourceCountChanged }: SourcesTableProps) {
  const [data, setData] = React.useState<Source[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);

  // Filters and table state
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // Modal states
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [addNoteOpen, setAddNoteOpen] = React.useState(false);
  const [selectedSource, setSelectedSource] = React.useState<Source | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);

  // Bulk actions state
  const [bulkDeleting, setBulkDeleting] = React.useState(false);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = React.useState(false);
  const [bulkReindexing, setBulkReindexing] = React.useState(false);

  const canUpload = useAiPermission("ai.knowledge.upload");
  const canDelete = useAiPermission("ai.knowledge.delete");

  const fetchSources = React.useCallback(
    async (showSpinner = true) => {
      try {
        if (showSpinner) setLoading(true);
        const res = await aiClient.listSources(collectionId, {
          search: search.trim() || undefined,
          status: statusFilter !== "all" ? (statusFilter as SourceStatus) : undefined,
          type: typeFilter !== "all" ? (typeFilter as SourceType) : undefined,
          page: pagination.pageIndex + 1,
          pageSize: pagination.pageSize,
        });
        setData(res.items);
        setTotal(res.total);
      } catch (err) {
        console.error("Failed to load sources:", err);
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [collectionId, search, statusFilter, typeFilter, pagination.pageIndex, pagination.pageSize],
  );

  // Initial and param change fetch
  React.useEffect(() => {
    void fetchSources(true);
    setRowSelection({});
  }, [fetchSources]);

  // Polling for pending sources (queued or processing) every 3 seconds
  React.useEffect(() => {
    const hasPending = data.some((s) => s.status === "queued" || s.status === "processing");
    if (!hasPending) return;

    const intervalId = setInterval(() => {
      void fetchSources(false);
    }, 3000);

    return () => clearInterval(intervalId);
  }, [data, fetchSources]);

  // Single item actions
  const handleInspect = React.useCallback((source: Source) => {
    setSelectedSource(source);
    setDetailOpen(true);
  }, []);

  const handleReindex = React.useCallback(
    async (source: Source) => {
      try {
        await aiClient.reindexSource(source.id);
        toast.success(`Reindexing queued for "${source.name}"`);
        await fetchSources(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to reindex source");
      }
    },
    [fetchSources],
  );

  const handleDelete = React.useCallback((source: Source) => {
    setSelectedSource(source);
    setDetailOpen(true);
  }, []);

  // Bulk actions
  const selectedSourceIds = React.useMemo(() => {
    return Object.keys(rowSelection).filter((key) => rowSelection[key]);
  }, [rowSelection]);

  const handleBulkReindex = async () => {
    if (selectedSourceIds.length === 0) return;
    try {
      setBulkReindexing(true);
      for (const id of selectedSourceIds) {
        await aiClient.reindexSource(id);
      }
      toast.success(`Reindexing ${selectedSourceIds.length} sources`);
      setRowSelection({});
      await fetchSources(false);
    } catch (_err) {
      toast.error("Failed to reindex all selected sources");
    } finally {
      setBulkReindexing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedSourceIds.length === 0) return;
    try {
      setBulkDeleting(true);
      for (const id of selectedSourceIds) {
        await aiClient.deleteSource(id);
      }
      toast.success(`Deleted ${selectedSourceIds.length} sources`);
      setBulkDeleteDialogOpen(false);
      setRowSelection({});
      await fetchSources(true);
      await onSourceCountChanged?.();
    } catch (_err) {
      toast.error("Failed to delete all selected sources");
    } finally {
      setBulkDeleting(false);
    }
  };

  const columns = React.useMemo(() => {
    return createSourcesColumns({
      onInspect: handleInspect,
      onReindex: handleReindex,
      onDelete: handleDelete,
      canUpload,
      canDelete,
    });
  }, [canUpload, canDelete, handleReindex, handleInspect, handleDelete]);

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    state: {
      sorting,
      pagination,
      rowSelection,
    },
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
  });

  const totalPages = Math.max(1, Math.ceil(total / pagination.pageSize));
  const hasPendingIngestion = data.some((s) => s.status === "queued" || s.status === "processing");

  return (
    <div className="flex min-w-0 flex-1 flex-col space-y-4">
      {/* Top Header & Actions Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-lg tracking-tight">{collectionName}</h3>
            {hasPendingIngestion && (
              <Badge
                variant="secondary"
                className="animate-pulse gap-1 border-sky-500/20 bg-sky-500/10 text-[11px] text-sky-700 dark:text-sky-300"
              >
                <Icons.RotateCcw className="size-3 animate-spin" />
                Live Ingestion Active
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-xs">
            {total} {total === 1 ? "document source" : "document sources"} indexed in this collection
          </p>
        </div>

        {canUpload && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setAddNoteOpen(true)} className="h-8 gap-1.5 text-xs">
              <Icons.Note className="size-3.5 text-amber-500" />
              <span>Add Note</span>
            </Button>

            <Button size="sm" onClick={() => setUploadOpen(true)} className="h-8 gap-1.5 text-xs">
              <Icons.Upload className="size-3.5" />
              <span>Upload Documents</span>
            </Button>
          </div>
        )}
      </div>

      {/* Filter Toolbar & Search */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border bg-card/60 p-2 text-xs">
        <div className="flex min-w-64 flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-44 max-w-sm flex-1">
            <Icons.Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by source name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 rounded-md pl-8 text-xs"
            />
          </div>

          {/* Type Filter */}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-8 w-32 text-xs">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="docx">DOCX</SelectItem>
              <SelectItem value="xlsx">XLSX</SelectItem>
              <SelectItem value="csv">CSV</SelectItem>
              <SelectItem value="txt">TXT</SelectItem>
              <SelectItem value="md">Markdown</SelectItem>
              <SelectItem value="note">Pasted Note</SelectItem>
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 w-36 text-xs">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="ready">Ready</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="queued">Queued</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Bulk Actions Banner (appears when rows selected) */}
        {selectedSourceIds.length > 0 && canDelete && (
          <div className="flex items-center gap-2 rounded-md bg-muted/80 px-2.5 py-1">
            <span className="font-medium text-xs">{selectedSourceIds.length} selected</span>
            <Button
              size="xs"
              variant="outline"
              onClick={handleBulkReindex}
              disabled={bulkReindexing}
              className="h-6 gap-1 px-2 text-[11px]"
            >
              <Icons.RotateCcw className={`size-3 ${bulkReindexing ? "animate-spin" : ""}`} />
              Reindex
            </Button>
            <Button
              size="xs"
              variant="destructive"
              onClick={() => setBulkDeleteDialogOpen(true)}
              disabled={bulkDeleting}
              className="h-6 gap-1 px-2 text-[11px]"
            >
              <Icons.Trash className="size-3" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* TanStack Data Table */}
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader className="bg-muted/20">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-xs">
                    {header.isPlaceholder
                      ? null
                      : header.column.columnDef.header instanceof Function
                        ? header.column.columnDef.header(header.getContext())
                        : header.column.columnDef.header}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              [1, 2, 3, 4, 5].map((n) => (
                <TableRow key={n}>
                  <TableCell colSpan={columns.length} className="h-12 animate-pulse bg-muted/10" />
                </TableRow>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-44 text-center">
                  <div className="flex flex-col items-center justify-center text-muted-foreground text-xs">
                    <Icons.FileAdd className="mb-2 size-8 text-muted-foreground/30" />
                    <p className="font-medium">No document sources found</p>
                    <p className="mt-1 text-muted-foreground/80">
                      Upload files or add notes to this collection to enable semantic retrieval.
                    </p>
                    {canUpload && (
                      <Button size="xs" variant="outline" onClick={() => setUploadOpen(true)} className="mt-3 gap-1.5">
                        <Icons.Upload className="size-3" />
                        Upload Now
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="transition-colors hover:bg-muted/30"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2 text-xs">
                      {cell.column.columnDef.cell instanceof Function
                        ? cell.column.columnDef.cell(cell.getContext())
                        : (cell.getValue() as React.ReactNode)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-muted-foreground text-xs">
        <div>
          Showing{" "}
          <span className="font-semibold text-foreground">
            {total === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1}
          </span>{" "}
          to{" "}
          <span className="font-semibold text-foreground">
            {Math.min((pagination.pageIndex + 1) * pagination.pageSize, total)}
          </span>{" "}
          of <span className="font-semibold text-foreground">{total}</span> sources
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="xs"
            onClick={() => setPagination((p) => ({ ...p, pageIndex: p.pageIndex - 1 }))}
            disabled={pagination.pageIndex === 0 || loading}
            className="h-7 text-xs"
          >
            Previous
          </Button>
          <span className="px-2 font-mono text-[11px]">
            Page {pagination.pageIndex + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="xs"
            onClick={() => setPagination((p) => ({ ...p, pageIndex: p.pageIndex + 1 }))}
            disabled={pagination.pageIndex + 1 >= totalPages || loading}
            className="h-7 text-xs"
          >
            Next
          </Button>
        </div>
      </div>

      {/* Upload Dialog */}
      <UploadSourceDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        collectionId={collectionId}
        onSuccess={async () => {
          await fetchSources(true);
          await onSourceCountChanged?.();
        }}
      />

      {/* Add Note Dialog */}
      <AddNoteDialog
        open={addNoteOpen}
        onOpenChange={setAddNoteOpen}
        collectionId={collectionId}
        onSuccess={async () => {
          await fetchSources(true);
          await onSourceCountChanged?.();
        }}
      />

      {/* Source Detail Sheet */}
      <SourceDetailSheet
        source={selectedSource}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onSourceUpdated={async () => {
          await fetchSources(false);
        }}
        onSourceDeleted={async () => {
          await fetchSources(true);
          await onSourceCountChanged?.();
        }}
      />

      {/* Bulk Delete Dialog */}
      <Dialog open={bulkDeleteDialogOpen} onOpenChange={setBulkDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Bulk Delete Sources</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong className="text-foreground">{selectedSourceIds.length}</strong>{" "}
              selected documents? All vector representations and cached snippets will be permanently purged.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBulkDeleteDialogOpen(false)}
              disabled={bulkDeleting}
            >
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleBulkDelete} disabled={bulkDeleting}>
              {bulkDeleting ? "Deleting..." : "Delete Selected"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
