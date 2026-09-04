"use client";

import { useEffect, useState } from "react";
import { Users } from "@/components/blocks/users";
import { UserRow } from "@/components/blocks/users-data";
import { api } from "@/lib/api";

export default function Page() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get("/root-users");
        setUsers(response.data);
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
