"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export interface FileWithMeta {
  id: string;
  file: File;
  progress: number;
  status: "idle" | "uploading" | "done" | "error";
  error?: string;
}

interface DropzoneProps {
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  files: FileWithMeta[];
  onFilesChange: (files: FileWithMeta[]) => void;
  disabled?: boolean;
  className?: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function Dropzone({
  accept = ".pdf,.docx,.xlsx,.csv,.txt,.md",
  multiple = true,
  maxSizeMB = 50,
  files,
  onFilesChange,
  disabled = false,
  className,
}: DropzoneProps) {
  const [isDragOver, setIsDragOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFiles = (incomingFiles: FileList | File[]) => {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    const acceptedList = accept
      .split(",")
      .map((item) => item.trim().toLowerCase());

    const newItems: FileWithMeta[] = [];

    Array.from(incomingFiles).forEach((file) => {
      const ext = `.${file.name.split(".").pop()?.toLowerCase()}`;
      const isAcceptedType =
        accept === "*" ||
        acceptedList.includes(ext) ||
        acceptedList.some((t) => file.type.toLowerCase().includes(t.replace("*", "")));

      if (!isAcceptedType) {
        newItems.push({
          id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          progress: 0,
          status: "error",
          error: `Unsupported file type (${ext || file.type})`,
        });
        return;
      }

      if (file.size > maxSizeBytes) {
        newItems.push({
          id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          progress: 0,
          status: "error",
          error: `File exceeds ${maxSizeMB}MB limit (${formatFileSize(file.size)})`,
        });
        return;
      }

      newItems.push({
        id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        progress: 0,
        status: "idle",
      });
    });

    if (multiple) {
      onFilesChange([...files, ...newItems]);
    } else {
      onFilesChange(newItems.slice(0, 1));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled || !e.dataTransfer.files) return;
    handleFiles(e.dataTransfer.files);
  };

  const removeFile = (id: string) => {
    onFilesChange(files.filter((f) => f.id !== id));
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Drop Target Box */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          isDragOver
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/40 hover:bg-muted/30",
          disabled && "cursor-not-allowed opacity-60 hover:border-border hover:bg-transparent"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            if (e.target.files) {
              handleFiles(e.target.files);
              e.target.value = "";
            }
          }}
          className="hidden"
        />

        <div className="flex size-12 items-center justify-center rounded-full bg-muted transition-transform group-hover:scale-105">
          <Icons.CloudUpload
            className="size-6 text-muted-foreground transition-colors group-hover:text-primary"
          />
        </div>

        <p className="mt-3 font-medium text-sm">
          <span className="font-semibold text-primary hover:underline">Click to upload</span> or drag and drop
        </p>
        <p className="mt-1 text-muted-foreground text-xs">
          Supported: PDF, DOCX, XLSX, CSV, TXT, MD (up to {maxSizeMB}MB per file)
        </p>
      </div>

      {/* Selected Files List with Progress */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((item) => (
            <div
              key={item.id}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-2.5 text-sm transition-colors",
                item.status === "error" ? "border-destructive/30 bg-destructive/5" : "border-border bg-card",
              )}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                {item.status === "error" ? (
                  <Icons.AlertCircle className="size-4 text-destructive" />
                ) : item.status === "done" ? (
                  <Icons.CheckCircle className="size-4 text-emerald-500" />
                ) : (
                  <Icons.File className="size-4 text-primary" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-xs sm:text-sm">{item.file.name}</span>
                  <span className="shrink-0 text-muted-foreground text-xs">{formatFileSize(item.file.size)}</span>
                </div>

                {item.status === "uploading" && <Progress value={item.progress} className="h-1.5" />}

                {item.status === "error" && item.error && <p className="text-destructive text-xs">{item.error}</p>}
              </div>

              {item.status !== "uploading" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => removeFile(item.id)}
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <Icons.Cancel className="size-3.5" />
                  <span className="sr-only">Remove file</span>
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
