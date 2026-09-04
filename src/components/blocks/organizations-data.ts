import { Organization } from "./organizations-columns";

export const organizations: Organization[] = [
  {
    id: "uuid-1",
    accountId: "acme-corp",
    name: "Acme Corporation",
    legalName: "Acme Corp Inc.",
    status: "active",
    createdAt: new Date().toISOString(),
  },
  {
    id: "uuid-2",
    accountId: "globex",
    name: "Globex",
    legalName: "Globex Corporation",
    status: "active",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
  },
  {
    id: "uuid-3",
    accountId: "soylent",
    name: "Soylent",
    status: "suspended",
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
  {
    id: "uuid-4",
    accountId: "stark-ind",
    name: "Stark Industries",
    legalName: "Stark Industries LLC",
    status: "active",
    createdAt: new Date(Date.now() - 86400000 * 120).toISOString(),
  },
];
