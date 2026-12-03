import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import * as schema from "./schema";
import { ensureSchema } from "./init";
import path from "path";
import fs from "fs";

type DbClient = ReturnType<typeof drizzlePg<typeof schema>>;

const globalForDb = globalThis as unknown as {
  __db?: DbClient;
  __dbInitPromise?: Promise<DbClient>;
};

async function createDb(): Promise<DbClient> {
  const databaseUrl =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL;

  if (databaseUrl && databaseUrl.startsWith("postgres")) {
    const pool = new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("localhost") ? undefined : { rejectUnauthorized: false },
    });
    await ensureSchema((sqlStr) => pool.query(sqlStr));
    return drizzlePg(pool, { schema });
  }

  // Zero-config local PostgreSQL via PGlite (use /tmp on read-only serverless FS)
  const baseDir = process.env.VERCEL ? "/tmp" : process.cwd();
  const dataDir = path.join(baseDir, ".data", "pglite");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const client = new PGlite(dataDir);
  await ensureSchema((sqlStr) => client.exec(sqlStr));
  return drizzlePglite(client, { schema }) as unknown as DbClient;
}

export async function getDb(): Promise<DbClient> {
  if (globalForDb.__db) {
    return globalForDb.__db;
  }
  if (!globalForDb.__dbInitPromise) {
    globalForDb.__dbInitPromise = createDb().then((db) => {
      globalForDb.__db = db;
      return db;
    });
  }
  return globalForDb.__dbInitPromise;
}
