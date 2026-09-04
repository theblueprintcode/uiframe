"use client";

import { MetricCards } from "@/components/blocks/default-metric-cards";
import { PerformanceOverview } from "@/components/blocks/default-performance-overview";
import { RecentCustomersTable } from "@/components/blocks/default-customers-table";
import { SubscriberOverview } from "@/components/blocks/default-subscriber-overview";

export default function DashboardDefaultPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back. Here's an overview of your platform.
        </p>
      </div>

      <MetricCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PerformanceOverview />
        </div>
        <div className="lg:col-span-1">
          <SubscriberOverview />
        </div>
      </div>

      <div className="w-full">
        <RecentCustomersTable data={[]} />
      </div>
    </div>
  );
}
