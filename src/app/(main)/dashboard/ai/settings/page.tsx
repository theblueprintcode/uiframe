"use client";

import * as React from "react";

import { toast } from "sonner";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { aiClient } from "@/lib/ai/client";
import { useAiPermission } from "@/lib/ai/permissions";
import type { AiSettings, LauncherPlacement } from "@/lib/ai/types";

export default function AiSettingsPage() {
  const canManage = useAiPermission("ai.settings.manage");
  const canManageCredits = useAiPermission("ai.credits.manage");

  const [settings, setSettings] = React.useState<AiSettings | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const loadSettings = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await aiClient.getSettings();
      setSettings(res);
    } catch (err) {
      console.error("Failed to load AI settings:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (canManage) {
      void loadSettings();
    }
  }, [canManage, loadSettings]);

  if (!canManage) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/80 bg-card p-12 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <Icons.Lock className="size-6" />
        </div>
        <h3 className="font-semibold text-base">Permission Required</h3>
        <p className="mt-1 max-w-sm text-muted-foreground text-xs">
          You need the <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">ai.settings.manage</code>{" "}
          permission to configure organization-level AI controls.
        </p>
      </div>
    );
  }

  const handleToggleAssistant = async (enabled: boolean) => {
    if (!settings) return;
    try {
      setSaving(true);
      const updated = await aiClient.updateSettings({ assistantEnabled: enabled });
      setSettings(updated);
      toast.success(enabled ? "AI Assistant enabled" : "AI Assistant disabled", {
        description: `Assistant is now ${enabled ? "available" : "disabled"} for all organization members.`,
      });
    } catch (err) {
      toast.error("Failed to update settings", {
        description: err instanceof Error ? err.message : "Internal error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChangeDefaultLauncher = async (placement: LauncherPlacement) => {
    if (!settings) return;
    try {
      setSaving(true);
      const updated = await aiClient.updateSettings({ defaultLauncher: placement });
      setSettings(updated);
      toast.success("Default launcher updated", {
        description: `New organization members will default to '${placement}' launcher placement.`,
      });
    } catch (err) {
      toast.error("Failed to update launcher", {
        description: err instanceof Error ? err.message : "Internal error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="font-medium text-lg">Settings & Configuration</h3>
        <p className="text-muted-foreground text-sm">
          Manage Cortex runtime parameters, assistant availability, and tenant credit configuration.
        </p>
      </div>
      <Separator />

      {/* Cortex AI Engine Configuration */}
      <Card className="border-border/80">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Icons.Brain className="size-4 text-primary" />
            <CardTitle className="font-semibold text-base">Cortex AI Engine Configuration</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Core engine switches, streaming behavior, and UI launcher defaults.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between space-x-4 rounded-lg border border-border p-3.5">
            <div className="space-y-0.5">
              <Label htmlFor="assistant-enabled-toggle" className="cursor-pointer font-medium text-xs">
                Enable AI Assistant
              </Label>
              <p className="text-[11px] text-muted-foreground">
                When turned off, the docked assistant, shortcut, and floating launchers are disabled for all members.
              </p>
            </div>
            <Switch
              id="assistant-enabled-toggle"
              disabled={loading || saving}
              checked={settings?.assistantEnabled ?? true}
              onCheckedChange={handleToggleAssistant}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1">
            <div className="space-y-1.5">
              <Label htmlFor="default-launcher-select" className="font-medium text-xs">
                Default Launcher Placement
              </Label>
              <NativeSelect
                id="default-launcher-select"
                disabled={loading || saving}
                value={settings?.defaultLauncher ?? "header"}
                onChange={(e) => handleChangeDefaultLauncher(e.target.value as LauncherPlacement)}
                className="w-full text-xs"
              >
                <option value="header">Header Bar Button</option>
                <option value="floating">Floating Bubble (Bottom Right)</option>
                <option value="off">Off (Keyboard Shortcut Only: ⌘⇧J)</option>
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label className="font-medium text-xs">Cortex Runtime Engine</Label>
              <div className="flex h-9 items-center justify-between rounded-md border border-input bg-muted/30 px-3 text-xs">
                <span className="font-mono text-[11px] text-muted-foreground">FastAPI · SSE Streamer</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
                  <span className="size-1.5 rounded-full bg-emerald-500" /> Connected
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tenant Configuration & Credits */}
      <Card className="border-border/80">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Icons.Building2 className="size-4 text-primary" />
            <CardTitle className="font-semibold text-base">Tenant Configuration & Credits</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Credit limits, monthly quotas, and BYOK routing policies allocated to this tenant organization.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border/70 bg-muted/20 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-medium">Monthly Credit Quota</span>
              <span className="font-mono font-semibold text-primary">5,000 credits / mo</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Credits represent compute units consumed by Cortex runs for all members of this tenant organization.
              Renews on the 1st of every month.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1 text-xs">
            <div className="space-y-1">
              <span className="font-medium">Overdraft Policy</span>
              <p className="text-[11px] text-muted-foreground">
                Inference halts when tenant quota reaches 0. Admins can configure BYOK to bypass platform credits.
              </p>
            </div>
            <div className="space-y-1">
              <span className="font-medium">BYOK Policy</span>
              <p className="text-[11px] text-muted-foreground">
                Tenant members can supply private OpenAI, Anthropic, or Gemini keys to execute runs at 0 tenant credit
                cost.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Platform Admin Only Scope */}
      {canManageCredits && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Icons.Shield className="size-4" />
              <CardTitle className="font-semibold text-sm">Platform Admin Scope</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground text-xs">
              Emergency killswitch & tenant quota adjustments
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-muted-foreground text-xs">
            <p>
              Platform root administrators hold the authority to pause AI inference across individual tenant
              organizations or provision customized credit pools.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
