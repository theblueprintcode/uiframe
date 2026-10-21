import { QueueDashboard } from "@/components/blocks/queue-dashboard";

export default function QueuesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-semibold text-3xl tracking-tight">Queues</h1>
        <p className="mt-1 text-muted-foreground text-sm">Live view of every lane and the jobs running on it.</p>
      </div>
      <QueueDashboard />
    </div>
  );
}
