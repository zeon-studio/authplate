import type { Contract } from "@/prisma/contract";
import contractJson from "@/prisma/contract.json" with { type: "json" };
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";

function createClient() {
  return postgres({
    contract: contractFromJson<Contract>(contractJson),
    url: process.env.DATABASE_URL!,
  });
}

declare global {
  var db: ReturnType<typeof createClient> | undefined;
}

// Reuse one client (and its connection pool) across hot reloads in development
export const db = globalThis.db ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.db = db;
}
