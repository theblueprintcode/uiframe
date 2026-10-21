"use client";

import { useCallback, useEffect, useState } from "react";

import { toast } from "sonner";

import { QueueGroupsManager } from "@/components/blocks/queue-groups-manager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  getQueueGroups,
  getQueueSettings,
  type QueueGroup,
  type QueueSettings,
  updateQueueSettings,
} from "@/lib/api/queues";

/** Numeric fields edited as text so a half-typed value does not snap back. */
type Draft = Record<string, string>;

const NUMERIC_FIELDS = [
  "mainConcurrency",
  "defaultGroupConcurrency",
  "maxAttempts",
  "backoffDelayMs",
  "removeOnCompleteCount",
  "removeOnFailCount",
  "rateLimitMax",
  "rateLimitDurationMs",
] as const;

export default function QueueSettingsPage() {
  const [settings, setSettings] = useState<QueueSettings | null>(null);
  const [groups, setGroups] = useState<QueueGroup[]>([]);
  const [draft, setDraft] = useState<Draft>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [nextSettings, nextGroups] = await Promise.all([getQueueSettings(), getQueueGroups()]);
      setSettings(nextSettings);
      setGroups(nextGroups);
      setDraft(Object.fromEntries(NUMERIC_FIELDS.map((field) => [field, String(nextSettings[field])])));
    } catch (error) {
      toast.error(`Could not load queue settings: ${(error as Error).message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const patch = async (values: Partial<QueueSettings>) => {
    setSaving(true);
    try {
      setSettings(await updateQueueSettings(values));
      toast.success("Queue settings saved");
    } catch (error) {
      toast.error(`Could not save queue settings: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const saveAll = () =>
    patch({
      ...(Object.fromEntries(NUMERIC_FIELDS.map((field) => [field, Number(draft[field])])) as Partial<QueueSettings>),
      keyPrefix: settings?.keyPrefix,
      backoffType: settings?.backoffType,
    });

  if (loading) {
    return <div className="text-muted-foreground text-sm">Loading queue settings…</div>;
  }

  if (!settings) {
    return <div className="text-destructive text-sm">Queue settings are unavailable.</div>;
  }

  const numberField = (field: (typeof NUMERIC_FIELDS)[number], label: string, hint: string) => (
    <div className="space-y-2">
      <Label htmlFor={field}>{label}</Label>
      <Input
        id={field}
        inputMode="numeric"
        value={draft[field] ?? ""}
        onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
      />
      <p className="text-muted-foreground text-xs">{hint}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium text-lg">Queue Management</h3>
        <p className="text-muted-foreground text-sm">
          Tune how background jobs run. Changes apply immediately — workers are rebuilt without a restart.
        </p>
      </div>
      <Separator />

      <section className="space-y-4">
        <h4 className="font-medium text-sm">Throughput</h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {numberField("mainConcurrency", "Main lane concurrency", "Ungrouped jobs running at once.")}
          {numberField(
            "defaultGroupConcurrency",
            "Default group concurrency",
            "Applied to groups that do not set their own.",
          )}
          {numberField("rateLimitMax", "Rate limit", "Jobs per window, per lane. 0 disables it.")}
          {numberField("rateLimitDurationMs", "Rate limit window (ms)", "Length of one window.")}
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <h4 className="font-medium text-sm">Retries</h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {numberField("maxAttempts", "Max attempts", "Includes the first run.")}
          <div className="space-y-2">
            <Label htmlFor="backoffType">Backoff</Label>
            <Select
              value={settings.backoffType}
              onValueChange={(value) =>
                setSettings({ ...settings, backoffType: value as QueueSettings["backoffType"] })
              }
            >
              <SelectTrigger id="backoffType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="exponential">Exponential</SelectItem>
                <SelectItem value="fixed">Fixed</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-muted-foreground text-xs">How the retry delay grows.</p>
          </div>
          {numberField("backoffDelayMs", "Base retry delay (ms)", "Delay before the first retry.")}
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <h4 className="font-medium text-sm">Retention</h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {numberField("removeOnCompleteCount", "Completed jobs kept", "History available on the queue dashboard.")}
          {numberField("removeOnFailCount", "Failed jobs kept", "Older failures are trimmed.")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="keyPrefix">Redis key prefix</Label>
          <Input
            id="keyPrefix"
            value={settings.keyPrefix}
            onChange={(e) => setSettings({ ...settings, keyPrefix: e.target.value })}
          />
          <p className="text-muted-foreground text-xs">
            Isolates this deployment inside a shared Redis. Changing it hides existing jobs.
          </p>
        </div>
      </section>

      <Separator />

      <section className="space-y-3">
        <h4 className="font-medium text-sm">Availability</h4>
        <div className="flex items-center justify-between rounded-md border p-3">
          <div>
            <Label htmlFor="mainPaused">Pause main lane</Label>
            <p className="text-muted-foreground text-xs">Group lanes keep running.</p>
          </div>
          <Switch
            id="mainPaused"
            checked={settings.mainPaused}
            onCheckedChange={(checked) => void patch({ mainPaused: checked })}
          />
        </div>
        <div className="flex items-center justify-between rounded-md border border-destructive/40 p-3">
          <div>
            <Label htmlFor="paused">Pause everything</Label>
            <p className="text-muted-foreground text-xs">Kill switch. Queued work is kept, nothing is processed.</p>
          </div>
          <Switch
            id="paused"
            checked={settings.paused}
            onCheckedChange={(checked) => void patch({ paused: checked })}
          />
        </div>
      </section>

      <Separator />

      <QueueGroupsManager groups={groups} onChange={load} />

      <div className="pt-2">
        <Button onClick={() => void saveAll()} disabled={saving}>
          {saving ? "Saving…" : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
