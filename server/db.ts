import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle, type NeonDatabase } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

/**
 * Whether a real PostgreSQL database is configured.
 *
 * When DATABASE_URL is not set the app runs in demo mode with in-memory
 * storage (see server/storage.ts): every feature works, but data resets
 * when the server restarts. Set DATABASE_URL to use PostgreSQL instead.
 */
export const hasDatabase = Boolean(process.env.DATABASE_URL);

if (!hasDatabase) {
  console.warn(
    "[db] DATABASE_URL is not set — running with in-memory demo storage. " +
      "Data will reset on restart. Set DATABASE_URL (see .env.example) to use PostgreSQL.",
  );
}

export const pool = hasDatabase
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : null;

// `db` is only dereferenced by DatabaseStorage / seed scripts, which are
// only used when hasDatabase is true.
export const db: NeonDatabase<typeof schema> = pool
  ? drizzle(pool, { schema })
  : (null as unknown as NeonDatabase<typeof schema>);

/**
 * Probe the configured database with a timed `SELECT 1`.
 * Returns true when PostgreSQL answers within the timeout.
 */
export async function checkDatabaseHealth(timeoutMs = 2000): Promise<boolean> {
  if (!pool) return false;
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      pool.query("SELECT 1"),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Database health check timed out after ${timeoutMs}ms`)),
          timeoutMs,
        );
      }),
    ]);
    return true;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
