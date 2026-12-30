import type { Database } from "better-sqlite3";
import { createMemoryDb } from "./db";
import { seedDatabase } from "./seed";

/**
 * The public demo (/demo) runs on its own in-memory database holding only the
 * sample personas from seed.ts. It never reads or writes the live database, so
 * details captured from real visitors can't appear in it.
 *
 * Sample dates are relative to today, so it is rebuilt when the date changes.
 */
let cached: { day: string; database: Database } | undefined;

export function getDemoDb(): Database {
  const day = new Date().toISOString().slice(0, 10);
  if (cached?.day !== day) {
    const database = createMemoryDb();
    seedDatabase(true, database);
    cached = { day, database };
  }
  return cached.database;
}
