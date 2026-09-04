"use client";

import { useEffect, useState } from "react";
import { Roles } from "@/components/blocks/roles";
import { Role } from "@/components/blocks/roles-data";
import { api } from "@/lib/api";

export default function Page() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  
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
