"use client";

import { useEffect, useState } from "react";
import { OrganizationsTable } from "@/components/blocks/organizations-table";
import { Organization } from "@/components/blocks/organizations-columns";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAiPageContext } from "@/lib/ai/context";
import { api } from "@/lib/api";

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  useAiPageContext(
    loading
      ? null
      : {
          page: "organizations",
          title: "Organizations",
          filters: { totalAccounts: organizations.length },
          selection: organizations.slice(0, 1).map((o) => ({ id: String(o.id), label: o.name })),
        },
  );

  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        const response = await api.get("/accounts");
        setOrganizations(response.data);
      } catch (e) {
        console.error("Failed to fetch organizations:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizations();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Organizations</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your tenants, their settings, and access status.</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Create Organization
        </Button>
      </div>

      <div className="w-full">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading organizations...</div>
        ) : (
          <OrganizationsTable data={organizations} />
        )}
      </div>
    </div>
  );
}
