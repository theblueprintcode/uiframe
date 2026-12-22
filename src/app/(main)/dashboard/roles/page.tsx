"use client";

import { useEffect, useState } from "react";
import { Roles } from "@/components/blocks/roles";
import { Role } from "@/components/blocks/roles-data";
import { useAiPageContext } from "@/lib/ai/context";
import { api } from "@/lib/api";

export default function Page() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  useAiPageContext(
    loading
      ? null
      : {
          page: "roles",
          title: "Roles and Permissions",
          filters: { totalRoles: roles.length },
          selection: roles.slice(0, 1).map((r) => ({ id: r.role, label: r.role })),
        },
  );

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await api.get("/root-rbac/roles");
        setRoles(response.data);
      } catch (e) {
        console.error("Failed to fetch root roles:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchRoles();
  }, []);

  if (loading) {
    return <div className="p-8">Loading roles...</div>;
  }

  return <Roles roles={roles} />;
}
