
import { Pool } from "pg";

const globalForPg = globalThis as typeof globalThis & {
  __verimarkPostgresPool?: Pool;
};

function createPool() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    // Connection management
    max: 5,
    min: 0,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 10000,

    // Keep TCP connections alive
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
  });

  // Handle unexpected disconnections of idle connections.
  pool.on("error", (error) => {
    console.error("[database] Unexpected connection error:", error);
  });

  return pool;
}

// Reuse the same pool during Next.js development hot reloads.
export const db =
  globalForPg.__verimarkPostgresPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForPg.__verimarkPostgresPool = db;
}
