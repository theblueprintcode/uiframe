"use client";

import { useEffect, useState } from "react";

import { Users } from "@/components/blocks/users";
import type { UserRow } from "@/components/blocks/users-data";
import { useAiPageContext } from "@/lib/ai/context";
import { api } from "@/lib/api";

export default function Page() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  useAiPageContext(
    loading
      ? null
      : {
          page: "users",
          title: "Users Management",
          filters: { totalUsers: users.length },
          selection: users.slice(0, 1).map((u) => ({ id: u.email, label: u.name })),
        },
  );

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get("/root-users");
        const raw = Array.isArray(response.data) ? response.data : [];
        const normalized: UserRow[] = raw.map((u: Record<string, unknown>) => {
          let lastActive = Date.now();
          if (typeof u.lastActive === "number") {
            lastActive = u.lastActive;
          } else if (typeof u.lastActive === "string") {
            lastActive = new Date(u.lastActive).getTime();
          }

          return {
            name: String(u.name || "Unknown"),
            email: String(u.email || ""),
            role: String(u.role || "Member"),
            status: (u.status as UserRow["status"]) || "Active",
            team: (u.team as UserRow["team"]) || "Platform",
            workspace: Array.isArray(u.workspace) ? (u.workspace as string[]) : ["The Blueprint Code"],
            joinedDate: String(u.joinedDate || "24 Jun 2026, 9:23 AM"),
            lastActive,
          };
        });
        setUsers(normalized);
      } catch (e) {
        console.error("Failed to fetch root users:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) {
    return <div className="p-8">Loading users...</div>;
  }

  return <Users users={users} />;
}
