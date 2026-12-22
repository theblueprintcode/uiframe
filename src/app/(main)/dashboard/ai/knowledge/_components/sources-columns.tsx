"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Subscribe } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatFileSize } from "@/components/ui/dropzone";
import { Icons } from "@/components/ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Source, SourceStatus, SourceType } from "@/lib/ai/types";
import type { DataTableFeatures } from "@/lib/data-table-features";

function getSourceIcon(type: SourceType) {
  switch (type) {
    case "pdf":
      return <Icons.File className="size-4 text-rose-500" />;
    case "docx":
      return <Icons.File className="size-4 text-blue-500" />;
    case "xlsx":
    case "csv":
      return <Icons.FileAlt className="size-4 text-emerald-500" />;
    case "md":
    case "txt":
      return <Icons.SourceCode className="size-4 text-indigo-500" />;
    case "note":
      return <Icons.Note className="size-4 text-amber-500" />;
    default:
      return <Icons.File className="size-4 text-muted-foreground" />;
  }
}

function StatusBadge({ status, error }: { status: SourceStatus; error?: string }) {
  if (status === "queued") {
    return (
      <Badge variant="secondary" className="gap-1 font-normal text-muted-foreground text-xs">
        <Icons.Clock className="size-3" />
        Queued
      </Badge>
    );
  }

  if (status === "processing") {
    return (
      <Badge
        variant="secondary"
        className="gap-1.5 border-sky-500/20 bg-sky-500/10 font-medium text-sky-700 text-xs dark:text-sky-300"
      >
        <Icons.Loading className="size-3 animate-spin" />
        Processing
      </Badge>
    );
  }

  if (status === "ready") {
    return (
      <Badge
        variant="secondary"
        className="gap-1 border-emerald-500/20 bg-emerald-500/10 font-medium text-emerald-700 text-xs dark:text-emerald-300"
      >
        <Icons.CheckCircle className="size-3" />
        Ready
      </Badge>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant="destructive"
          className="cursor-help gap-1 border-destructive/20 bg-destructive/15 text-destructive text-xs"
        >
          <Icons.AlertCircle className="size-3" />
          Failed
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs text-xs">
        {error ?? "Ingestion processing encountered an error."}
      </TooltipContent>
    </Tooltip>
  );
}

export interface SourceColumnActions {
  onInspect: (source: Source) => void;
  onReindex: (source: Source) => void;
  onDelete: (source: Source) => void;
  canUpload?: boolean;
  canDelete?: boolean;
}

export function createSourcesColumns(actions: SourceColumnActions): ColumnDef<DataTableFeatures, Source>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Subscribe
          source={table.atoms.rowSelection}
          selector={() =>
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected() && "indeterminate")
          }
        >
          {(checked) => (
            <Checkbox
              checked={checked}
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Select all sources"
              className="translate-y-0.5"
            />
          )}
        </Subscribe>
      ),
      cell: ({ row }) => (
        <Subscribe source={row.table.atoms.rowSelection} selector={(selection) => Boolean(selection?.[row.id])}>
          {(checked) => (
            <Checkbox
              checked={checked}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label="Select source"
              className="translate-y-0.5"
            />
          )}
        </Subscribe>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-3 h-8 font-medium text-xs"
        >
          Source Name
          <Icons.ArrowUpDown className="ml-1.5 size-3.5" />
        </Button>
      ),
      cell: ({ row }) => {
        const source = row.original;
        return (
          <button
            type="button"
            className="flex cursor-pointer items-center gap-2.5 rounded py-1 text-left outline-none focus-visible:ring-1 focus-visible:ring-ring"
            onClick={() => actions.onInspect(source)}
          >
            <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted/60">
              {getSourceIcon(source.type)}
            </div>
            <div className="min-w-0">
              <span className="block truncate font-medium text-xs hover:underline sm:text-sm">{source.name}</span>
              <span className="text-[11px] text-muted-foreground">{formatFileSize(source.sizeBytes)}</span>
            </div>
          </button>
        );
      },
      enableSorting: true,
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.getValue("type") as SourceType;
        return (
          <Badge variant="outline" className="px-1.5 py-0 font-mono text-[10px] uppercase">
            {type}
          </Badge>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Ingestion Status",
      cell: ({ row }) => {
        const source = row.original;
        return <StatusBadge status={source.status} error={source.error} />;
      },
    },
    {
      accessorKey: "scope",
      header: "Scope",
      cell: ({ row }) => {
        const scope = row.getValue("scope") as "platform" | "tenant";
        if (scope === "platform") {
          return (
            <Badge
              variant="secondary"
              className="gap-1 border-purple-500/20 bg-purple-500/10 text-[10px] text-purple-700 dark:text-purple-300"
            >
              <Icons.Shield className="size-2.5" />
              Platform
            </Badge>
          );
        }
        return (
          <Badge variant="outline" className="text-[10px] text-muted-foreground">
            Tenant
          </Badge>
        );
      },
    },
    {
      accessorKey: "allowedRoles",
      header: "Allowed Roles",
      cell: ({ row }) => {
        const roles = row.original.allowedRoles || [];
        if (roles.length === 0) {
          return <span className="text-muted-foreground text-xs italic">All roles</span>;
        }
        if (roles.length <= 2) {
          return (
            <div className="flex flex-wrap gap-1">
              {roles.map((r) => (
                <Badge key={r} variant="secondary" className="px-1.5 py-0 text-[10px]">
                  {r}
                </Badge>
              ))}
            </div>
          );
        }
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1">
                <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                  {roles[0]}
                </Badge>
                <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                  +{roles.length - 1} more
                </Badge>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top">
              <div className="space-y-0.5 text-xs">
                {roles.map((r) => (
                  <div key={r}>• {r}</div>
                ))}
              </div>
            </TooltipContent>
          </Tooltip>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Added",
      cell: ({ row }) => {
        const date = new Date(row.original.createdAt);
        return <span className="text-muted-foreground text-xs">{date.toLocaleDateString()}</span>;
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const source = row.original;
        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-xs" className="size-7 text-muted-foreground">
                  <Icons.MoreHorizontal className="size-3.5" />
                  <span className="sr-only">Source menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => actions.onInspect(source)}>Inspect Details</DropdownMenuItem>

                {actions.canDelete && (
                  <>
                    <DropdownMenuItem onClick={() => actions.onReindex(source)}>
                      <Icons.RotateCcw className="mr-2 size-3.5" />
                      Reindex Source
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => actions.onDelete(source)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Icons.Trash className="mr-2 size-3.5" />
                      Delete Source
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
