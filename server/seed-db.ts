import "dotenv/config";
import { fileURLToPath } from "node:url";
import { db, hasDatabase, pool } from "./db";
import {
  users,
  contacts,
  billCategories,
  merchants,
  offers,
  transactions,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { resolveSeedPasswordHash } from "./password";
import {
  seedUser,
  seedContacts,
  SEED_BILL_CATEGORIES,
  SEED_MERCHANTS,
  seedOffers,
  seedTransactions,
} from "@shared/seed-data";

/**
 * Idempotent PostgreSQL seed: existing rows (matched by their natural
 * keys — username, upiId, name, title) are skipped, so `npm run db:seed`
 * can be re-run safely. Seed transactions are only inserted when the
 * demo user is newly created, to avoid duplicating history on re-runs.
 *
 * Throws on failure; the CLI entry point below exits non-zero.
 */
export async function seedDatabase(): Promise<void> {
  if (!hasDatabase) {
    throw new Error(
      "DATABASE_URL is not set — nothing to seed. " +
        "The app already runs with seeded in-memory demo data; " +
        "set DATABASE_URL (see .env.example) to seed a real PostgreSQL database.",
    );
  }

  // Refuses in production unless SEED_DEMO_PASSWORD is set.
  const passwordHash = resolveSeedPasswordHash({ refuseInProduction: true });
  const demoUser = seedUser(passwordHash);

  await db.transaction(async (tx) => {
    const [existingUser] = await tx
      .select()
      .from(users)
      .where(eq(users.username, demoUser.username));

    let user = existingUser;
    if (!user) {
      [user] = await tx.insert(users).values(demoUser).returning();
      console.log("Default user created:", user.id);
    } else {
      console.log("Default user already exists, skipping:", user.id);
    }

    const existingContacts = await tx
      .select()
      .from(contacts)
      .where(eq(contacts.userId, user.id));
    const contactUpiIds = new Set(existingContacts.map((c) => c.upiId));
    for (const contact of seedContacts(user.id)) {
      if (!contactUpiIds.has(contact.upiId)) {
        await tx.insert(contacts).values(contact);
      }
    }
    console.log("Contacts seeded");

    const existingCategories = await tx.select().from(billCategories);
    const categoryNames = new Set(existingCategories.map((c) => c.name));
    for (const category of SEED_BILL_CATEGORIES) {
      if (!categoryNames.has(category.name)) {
        await tx.insert(billCategories).values(category);
      }
    }
    console.log("Bill categories seeded");

    const existingMerchants = await tx.select().from(merchants);
    const merchantUpiIds = new Set(existingMerchants.map((m) => m.upiId));
    for (const merchant of SEED_MERCHANTS) {
      if (!merchantUpiIds.has(merchant.upiId)) {
        await tx.insert(merchants).values(merchant);
      }
    }
    console.log("Merchants seeded");

    const existingOffers = await tx.select().from(offers);
    const offerTitles = new Set(existingOffers.map((o) => o.title));
    for (const offer of seedOffers()) {
      if (!offerTitles.has(offer.title)) {
        await tx.insert(offers).values(offer);
      }
    }
    console.log("Offers seeded");

    if (!existingUser) {
      for (const txRow of seedTransactions(user.id)) {
        await tx.insert(transactions).values(txRow);
      }
      console.log("Transactions seeded");
    } else {
      console.log("Demo user pre-existed — seed transactions skipped");
    }
  });

  console.log("Database seeded successfully!");
}

const isMain =
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url).endsWith("seed-db.ts") &&
  process.argv[1].endsWith("seed-db.ts");

if (isMain) {
  seedDatabase()
    .then(async () => {
      await pool?.end();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error("Error seeding database:", error);
      await pool?.end().catch(() => undefined);
      process.exit(1);
    });
}
