import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  upiId: text("upi_id").notNull().unique(),
  avatar: text("avatar"),
  isVerified: boolean("is_verified").default(false),
  walletBalance: doublePrecision("wallet_balance").default(0),
  isPrimeMember: boolean("is_prime_member").default(false),
  rewardPoints: integer("reward_points").default(0),
  city: text("city"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Transactions table
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'credit' or 'debit'
  amount: doublePrecision("amount").notNull(),
  title: text("title").notNull(),
  note: text("note"),
  upiId: text("upi_id"),
  toUserId: integer("to_user_id").references(() => users.id),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Merchants table
export const merchants = pgTable("merchants", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  image: text("image"),
  rating: doublePrecision("rating"),
  distance: text("distance"),
  offer: text("offer"),
  isOpen: boolean("is_open").default(true),
  upiId: text("upi_id").notNull(),
});

// Contacts table (for recent contacts)
export const contacts = pgTable("contacts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  contactUserId: integer("contact_user_id").references(() => users.id),
  name: text("name").notNull(),
  upiId: text("upi_id").notNull(),
  avatar: text("avatar"),
  isRecent: boolean("is_recent").default(true),
  lastUsed: timestamp("last_used").defaultNow(),
});

// Bill categories
export const billCategories = pgTable("bill_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
});

// Offers
export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  expiresAt: timestamp("expires_at"),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  timestamp: true,
});

export const insertMerchantSchema = createInsertSchema(merchants).omit({
  id: true,
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  lastUsed: true,
});

export const insertBillCategorySchema = createInsertSchema(billCategories).omit({
  id: true,
});

export const insertOfferSchema = createInsertSchema(offers).omit({
  id: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type Merchant = typeof merchants.$inferSelect;
export type InsertMerchant = z.infer<typeof insertMerchantSchema>;

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;

export type BillCategory = typeof billCategories.$inferSelect;
export type InsertBillCategory = z.infer<typeof insertBillCategorySchema>;

export type Offer = typeof offers.$inferSelect;
export type InsertOffer = z.infer<typeof insertOfferSchema>;
