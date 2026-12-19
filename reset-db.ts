import "dotenv/config";
import { db, hasDatabase, pool } from "./server/db";
import {
  users,
  contacts,
  billCategories,
  merchants,
  offers,
  transactions,
} from "@shared/schema";
import { seedDatabase } from "./server/seed-db";

async function resetAndSeed() {
  if (!hasDatabase) {
    throw new Error(
      "DATABASE_URL is not set — nothing to reset. " +
        "Set DATABASE_URL (see .env.example) to reset a real PostgreSQL database.",
    );
  }

  console.log("Clearing existing data...");
  await db.transaction(async (tx) => {
    // Delete in reverse order of dependencies.
    await tx.delete(transactions);
    await tx.delete(offers);
    await tx.delete(merchants);
    await tx.delete(billCategories);
    await tx.delete(contacts);
    await tx.delete(users);
  });
  console.log("All tables cleared successfully");

  await seedDatabase();
}

resetAndSeed()
  .then(async () => {
    await pool?.end();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Error resetting and seeding database:", error);
    await pool?.end().catch(() => undefined);
    process.exit(1);
  });
