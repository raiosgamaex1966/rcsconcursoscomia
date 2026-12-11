import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaNextJsDrizzleDb?: NodePgDatabase;
};

function getPool(): Pool {
  if (globalForDb.__arenaNextJsPostgresqlPool) {
    return globalForDb.__arenaNextJsPostgresqlPool;
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }
  const isLocal =
    databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1");
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });
  globalForDb.__arenaNextJsPostgresqlPool = pool;
  return pool;
}

export const db: NodePgDatabase = new Proxy({} as NodePgDatabase, {
  get(_target, prop, receiver) {
    if (!globalForDb.__arenaNextJsDrizzleDb) {
      globalForDb.__arenaNextJsDrizzleDb = drizzle(getPool());
    }
    const value = Reflect.get(globalForDb.__arenaNextJsDrizzleDb, prop, receiver);
    return typeof value === "function"
      ? value.bind(globalForDb.__arenaNextJsDrizzleDb)
      : value;
  },
});
