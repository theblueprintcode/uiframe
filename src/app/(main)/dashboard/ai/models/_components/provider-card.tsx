"use client";

import * as React from "react";

import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { NativeSelect } from "@/components/ui/native-select";
import { aiClient } from "@/lib/ai/client";
import type { AiProvider, ProviderId, ProviderModels } from "@/lib/ai/types";

interface ProviderCardProps {
  provider: AiProvider;
  models?: ProviderModels;
  onRefresh: () => void;
  canManage: boolean;
}

const PROVIDER_INFO: Record<ProviderId, { name: string; description: string; icon: string }> = {
  anthropic: {
    name: "Anthropic",
    description: "Claude 3.7 Sonnet, Claude 3.5 Sonnet, and Claude 3.5 Haiku",
    icon: "sparkles",
  },
  openai: {
    name: "OpenAI",
    description: "GPT-4o, GPT-4o-mini, o1 reasoning models, and embeddings",
    icon: "bot",
  },
  google: {
    name: "Google Gemini",
    description: "Gemini 2.0 Flash, Gemini 1.5 Pro, and multilingual embeddings",
    icon: "flash",
  },
  openai_compatible: {
    name: "OpenAI Compatible",
    description: "Custom endpoints, self-hosted vLLM, Together AI, or Ollama",
    icon: "layers",
  },
};

export function ProviderCard({ provider, models, onRefresh, canManage }: ProviderCardProps) {
  const info = PROVIDER_INFO[provider.id];
  const [testing, setTesting] = React.useState(false);
  const [keyDialogOpen, setKeyDialogOpen] = React.useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);

  // Form states - write-only key (never stored after submit)
  const [keyInput, setKeyInput] = React.useState("");
  const [baseUrlInput, setBaseUrlInput] = React.useState(provider.baseUrl || "");
  const [selectedChatModel, setSelectedChatModel] = React.useState(provider.chatModel || models?.chatModels[0] || "");
  const [selectedEmbeddingModel, setSelectedEmbeddingModel] = React.useState(
    provider.embeddingModel || models?.embeddingModels[0] || "",
  );
  const [saving, setSaving] = React.useState(false);

  const handleTestConnection = async () => {
    try {
      setTesting(true);
      const res = await aiClient.testProvider(provider.id);
      if (res.ok) {
        toast.success(`${info.name} Verified`, {
          description: res.message || "Connection and credentials successfully validated.",
        });
      } else {
        toast.error(`${info.name} Test Failed`, {
          description: res.message || "Credentials rejected or endpoint timed out.",
        });
      }
      onRefresh();
    } catch (err) {
      toast.error("Connection Test Failed", {
        description: err instanceof Error ? err.message : "Unable to reach provider.",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim() && !provider.keyLast4) {
      toast.error("API Key is required");
      return;
    }

    try {
      setSaving(true);
      await aiClient.updateProvider(provider.id, {
        apiKey: keyInput.trim() || undefined,
        baseUrl: provider.id === "openai_compatible" ? baseUrlInput.trim() : undefined,
        chatModel: selectedChatModel || undefined,
        embeddingModel: selectedEmbeddingModel || undefined,
      });

      // Clear write-only key immediately from React state
      setKeyInput("");
      setKeyDialogOpen(false);
      toast.success(`${info.name} configuration saved`, {
        description: "Credentials securely updated. Calls using this provider bypass platform credit consumption.",
      });
      onRefresh();
    } catch (err) {
      toast.error("Failed to save provider", {
        description: err instanceof Error ? err.message : "Internal error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveKey = async () => {
    try {
      await aiClient.deleteProvider(provider.id);
      setDeleteConfirmOpen(false);
      toast.success(`${info.name} credentials removed`, {
        description: "Provider reverted to platform default routing.",
      });
      onRefresh();
    } catch (err) {
      toast.error("Failed to remove key", {
        description: err instanceof Error ? err.message : "Internal error",
      });
    }
  };

  const statusBadge = () => {
    switch (provider.status) {
      case "configured":
        return (
          <Badge
            variant="outline"
            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          >
            <Icons.Check className="mr-1 size-3" /> Configured
          </Badge>
        );
      case "invalid":
        return (
          <Badge variant="destructive" className="gap-1">
            <Icons.AlertCircle className="size-3" /> Invalid
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="font-normal text-muted-foreground">
            Not configured
          </Badge>
        );
    }
  };

  return (
    <>
      <Card className="overflow-hidden border border-border/80 transition-shadow hover:shadow-xs">
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icons.Bot className="size-5" />
            </div>
            <div>
              <CardTitle className="font-semibold text-base">{info.name}</CardTitle>
              <CardDescription className="text-xs">{info.description}</CardDescription>
            </div>
          </div>
          <div>{statusBadge()}</div>
        </CardHeader>

        <CardContent className="space-y-4 pt-1">
          {/* Key and Status Metadata */}
          <div className="grid grid-cols-1 gap-2 rounded-lg bg-muted/30 p-3 text-xs sm:grid-cols-2">
            <div>
              <span className="block text-[11px] text-muted-foreground">Key Credential</span>
              <span className="font-medium font-mono text-foreground">
                {provider.keyLast4 ? `•••• •••• •••• ${provider.keyLast4}` : "None (Platform default)"}
              </span>
            </div>

            {provider.baseUrl && (
              <div className="sm:col-span-2">
                <span className="block text-[11px] text-muted-foreground">Base URL</span>
                <span className="block truncate font-mono text-[11px] text-foreground">{provider.baseUrl}</span>
              </div>
            )}

            {provider.chatModel && (
              <div>
                <span className="block text-[11px] text-muted-foreground">Active Chat Model</span>
                <span className="font-medium text-foreground">{provider.chatModel}</span>
              </div>
            )}

            {provider.embeddingModel && (
              <div>
                <span className="block text-[11px] text-muted-foreground">Embedding Model</span>
                <span className="font-medium text-foreground">{provider.embeddingModel}</span>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-border/50 border-t pt-1">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={!canManage}
                onClick={() => setKeyDialogOpen(true)}
                className="h-8 gap-1.5 text-xs"
              >
                <Icons.Key className="size-3.5" />
                {provider.status === "configured" ? "Replace Key" : "Add Key"}
              </Button>

              {provider.keyLast4 && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!canManage}
                  onClick={() => setDeleteConfirmOpen(true)}
                  className="h-8 text-destructive text-xs hover:bg-destructive/10 hover:text-destructive"
                >
                  <Icons.Trash className="mr-1 size-3.5" />
                  Remove
                </Button>
              )}
            </div>

            {provider.keyLast4 && (
              <Button
                size="sm"
                variant="secondary"
                disabled={testing || !canManage}
                onClick={handleTestConnection}
                className="h-8 gap-1.5 text-xs"
              >
                {testing ? (
                  <>
                    <Icons.Refresh className="size-3 animate-spin" />
                    Testing...
                  </>
                ) : (
                  <>
                    <Icons.Check className="size-3" />
                    Test Connection
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add / Replace Key Modal */}
      <Dialog open={keyDialogOpen} onOpenChange={setKeyDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSaveKey}>
            <DialogHeader>
              <DialogTitle className="text-base">Configure {info.name}</DialogTitle>
              <DialogDescription className="text-xs">
                Enter your provider credentials. Keys are write-only, encrypted at rest, and never revealed back to the
                UI.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Write-only Password Input */}
              <div className="space-y-1.5">
                <Label htmlFor={`key-${provider.id}`} className="text-xs">
                  API Key {provider.keyLast4 ? "(Leave blank to keep existing key)" : ""}
                </Label>
                <Input
                  id={`key-${provider.id}`}
                  type="password"
                  autoComplete="off"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder={provider.keyLast4 ? `•••• •••• •••• ${provider.keyLast4}` : "sk-..."}
                  className="font-mono text-xs"
                />
              </div>

              {/* Base URL for openai_compatible */}
              {provider.id === "openai_compatible" && (
                <div className="space-y-1.5">
                  <Label htmlFor="base-url" className="text-xs">
                    Base URL
                  </Label>
                  <Input
                    id="base-url"
                    type="url"
                    value={baseUrlInput}
                    onChange={(e) => setBaseUrlInput(e.target.value)}
                    placeholder="https://api.together.xyz/v1"
                    className="font-mono text-xs"
                  />
                </div>
              )}

              {/* Chat Model Selection */}
              {models?.chatModels && models.chatModels.length > 0 && (
                <div className="space-y-1.5">
                  <Label htmlFor="chat-model" className="text-xs">
                    Default Chat Model
                  </Label>
                  <NativeSelect
                    id="chat-model"
                    value={selectedChatModel}
                    onChange={(e) => setSelectedChatModel(e.target.value)}
                    className="text-xs"
                  >
                    {models.chatModels.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}

              {/* Embedding Model Selection */}
              {models?.embeddingModels && models.embeddingModels.length > 0 && (
                <div className="space-y-1.5">
                  <Label htmlFor="embedding-model" className="text-xs">
                    Embedding Model
                  </Label>
                  <NativeSelect
                    id="embedding-model"
                    value={selectedEmbeddingModel}
                    onChange={(e) => setSelectedEmbeddingModel(e.target.value)}
                    className="text-xs"
                  >
                    {models.embeddingModels.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="outline" size="sm" onClick={() => setKeyDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Saving..." : "Save Configuration"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Remove Key Confirmation */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {info.name} Key?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              This will permanently revoke your custom API key for this organization. Inference requests will fall back
              to standard platform models and consume organization credits.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveKey} className="bg-destructive text-destructive-foreground text-xs">
              Remove Key
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
