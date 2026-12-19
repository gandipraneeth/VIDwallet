import {
  User,
  InsertUser,
  Transaction,
  InsertTransaction,
  Merchant,
  InsertMerchant,
  Contact,
  InsertContact,
  BillCategory,
  InsertBillCategory,
  Offer,
  InsertOffer,
  users,
  transactions,
  merchants,
  contacts,
  billCategories,
  offers,
} from "@shared/schema";
import { db, hasDatabase } from "./db";
import { eq, and, or, gt, gte, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User methods
  getAllUsers(): Promise<User[]>;
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByUpiId(upiId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User | undefined>;
  
  // Transaction methods
  getTransaction(id: number): Promise<Transaction | undefined>;
  getTransactionsByUserId(userId: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  // Merchant methods
  getMerchant(id: number): Promise<Merchant | undefined>;
  getMerchants(filter?: string): Promise<Merchant[]>;
  createMerchant(merchant: InsertMerchant): Promise<Merchant>;
  
  // Contact methods
  getContact(id: number): Promise<Contact | undefined>;
  getRecentContactsByUserId(userId: number): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
  
  // Bill category methods
  getBillCategories(): Promise<BillCategory[]>;
  createBillCategory(category: InsertBillCategory): Promise<BillCategory>;
  
  // Offer methods
  getOffers(): Promise<Offer[]>;
  createOffer(offer: InsertOffer): Promise<Offer>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private transactions: Map<number, Transaction>;
  private merchants: Map<number, Merchant>;
  private contacts: Map<number, Contact>;
  private billCategories: Map<number, BillCategory>;
  private offers: Map<number, Offer>;
  
  private userId: number;
  private transactionId: number;
  private merchantId: number;
  private contactId: number;
  private billCategoryId: number;
  private offerId: number;

  constructor() {
    this.users = new Map();
    this.transactions = new Map();
    this.merchants = new Map();
    this.contacts = new Map();
    this.billCategories = new Map();
    this.offers = new Map();
    
    this.userId = 1;
    this.transactionId = 1;
    this.merchantId = 1;
    this.contactId = 1;
    this.billCategoryId = 1;
    this.offerId = 1;
    
    this.initializeData();
  }
  
  private initializeData() {
    // Create default user
    const defaultUser: InsertUser = {
      username: "john_doe",
      password: "password123",
      name: "John Doe",
      upiId: "john@vididigi",
      avatar: "https://randomuser.me/api/portraits/men/75.jpg",
      isVerified: true,
      walletBalance: 2450.75,
      isPrimeMember: true,
      rewardPoints: 245,
      city: "New York",
    };
    this.createUser(defaultUser);
    
    // Create some contacts
    const contacts = [
      {
        userId: 1,
        name: "Michael Johnson",
        upiId: "michael@vididigi",
        avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      },
      {
        userId: 1,
        name: "Sarah Williams",
        upiId: "sarah@vididigi",
        avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      },
      {
        userId: 1,
        name: "David Thompson",
        upiId: "david@vididigi",
        avatar: "https://randomuser.me/api/portraits/men/67.jpg",
      },
    ];
    
    contacts.forEach(contact => this.createContact(contact));
    
    // Create bill categories
    const categories = [
      { name: "Mobile", icon: "ri-smartphone-line", color: "blue" },
      { name: "Electricity", icon: "ri-lightbulb-line", color: "yellow" },
      { name: "DTH", icon: "ri-tv-line", color: "red" },
      { name: "Credit Card", icon: "ri-bank-card-line", color: "green" },
      { name: "Broadband", icon: "ri-wifi-line", color: "purple" },
      { name: "Gas", icon: "ri-gas-station-line", color: "pink" },
      { name: "Water", icon: "ri-water-flash-line", color: "indigo" },
      { name: "More", icon: "ri-more-line", color: "gray" },
    ];
    
    categories.forEach(category => this.createBillCategory(category));
    
    // Create merchants
    const merchants = [
      {
        name: "Starbucks",
        category: "Coffee Shop",
        description: "Special offer: 15% cashback on VID payments",
        image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
        rating: 4.2,
        distance: "0.8 mi",
        offer: "15% off",
        isOpen: true,
        upiId: "starbucks@vididigi",
      },
      {
        name: "Whole Foods",
        category: "Grocery",
        description: "5% cashback on grocery purchases above $100",
        image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
        rating: 4.5,
        distance: "1.2 mi",
        offer: "5% cashback",
        isOpen: true,
        upiId: "wholefoods@vididigi",
      },
    ];
    
    merchants.forEach(merchant => this.createMerchant(merchant));
    
    // Create offers
    const offers = [
      {
        title: "20% Cashback",
        description: "On Movie Tickets",
        image: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      },
      {
        title: "$10 Off",
        description: "On Food Delivery",
        image: "https://images.unsplash.com/photo-1559087867-ce4c91325525?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
        expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
      },
      {
        title: "Spring Offer",
        description: "Earn 5x Rewards",
        image: "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      },
    ];
    
    offers.forEach(offer => this.createOffer(offer));
    
    // Create transactions
    const todayDate = new Date();
    const yesterdayDate = new Date(todayDate);
    yesterdayDate.setDate(todayDate.getDate() - 1);
    
    const transactions = [
      {
        userId: 1,
        type: "credit",
        amount: 250,
        title: "Received from Sarah",
        note: "Dinner split",
        upiId: "sarah@vididigi",
        timestamp: new Date(todayDate.setHours(14, 34, 0, 0)),
      },
      {
        userId: 1,
        type: "debit",
        amount: 48,
        title: "Paid to Starbucks",
        note: "Coffee & pastry",
        upiId: "starbucks@vididigi",
        timestamp: new Date(todayDate.setHours(10, 15, 0, 0)),
      },
      {
        userId: 1,
        type: "debit",
        amount: 145,
        title: "Electricity Bill",
        note: "Bill payment - April",
        upiId: "conedison@vididigi",
        timestamp: new Date(yesterdayDate.setHours(17, 20, 0, 0)),
      },
      {
        userId: 1,
        type: "debit",
        amount: 65,
        title: "Mobile Plan",
        note: "Monthly subscription",
        upiId: "verizon@vididigi",
        timestamp: new Date(yesterdayDate.setHours(9, 10, 0, 0)),
      },
    ];
    
    transactions.forEach(tx => this.createTransaction(tx));
  }

  // User methods
  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }
  
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByUpiId(upiId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.upiId === upiId,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const user: User = {
      ...insertUser,
      id,
      avatar: insertUser.avatar ?? null,
      isVerified: insertUser.isVerified ?? false,
      walletBalance: insertUser.walletBalance ?? 0,
      isPrimeMember: insertUser.isPrimeMember ?? false,
      rewardPoints: insertUser.rewardPoints ?? 0,
      city: insertUser.city ?? null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  // Transaction methods
  async getTransaction(id: number): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async getTransactionsByUserId(userId: number): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter((tx) => tx.userId === userId)
      .sort(
        (a, b) =>
          (b.timestamp?.getTime() ?? 0) - (a.timestamp?.getTime() ?? 0),
      );
  }

  async createTransaction(insertTx: InsertTransaction): Promise<Transaction> {
    const id = this.transactionId++;
    // Seed data may carry an explicit timestamp even though the insert
    // schema omits it; honor it when present.
    const providedTimestamp = (insertTx as { timestamp?: Date }).timestamp;
    const transaction: Transaction = {
      ...insertTx,
      id,
      note: insertTx.note ?? null,
      upiId: insertTx.upiId ?? null,
      toUserId: insertTx.toUserId ?? null,
      timestamp: providedTimestamp ?? new Date(),
    };
    this.transactions.set(id, transaction);
    return transaction;
  }
  
  // Merchant methods
  async getMerchant(id: number): Promise<Merchant | undefined> {
    return this.merchants.get(id);
  }

  async getMerchants(filter?: string): Promise<Merchant[]> {
    const merchants = Array.from(this.merchants.values());
    
    if (!filter || filter === "all") return merchants;
    
    if (filter === "rating") {
      return merchants.filter(m => m.rating && m.rating >= 4);
    }
    
    if (filter === "open") {
      return merchants.filter(m => m.isOpen);
    }
    
    if (filter === "offers") {
      return merchants.filter(m => m.offer);
    }
    
    return merchants;
  }

  async createMerchant(insertMerchant: InsertMerchant): Promise<Merchant> {
    const id = this.merchantId++;
    const merchant: Merchant = {
      ...insertMerchant,
      id,
      description: insertMerchant.description ?? null,
      image: insertMerchant.image ?? null,
      rating: insertMerchant.rating ?? null,
      distance: insertMerchant.distance ?? null,
      offer: insertMerchant.offer ?? null,
      isOpen: insertMerchant.isOpen ?? true,
    };
    this.merchants.set(id, merchant);
    return merchant;
  }
  
  // Contact methods
  async getContact(id: number): Promise<Contact | undefined> {
    return this.contacts.get(id);
  }

  async getRecentContactsByUserId(userId: number): Promise<Contact[]> {
    return Array.from(this.contacts.values())
      .filter((contact) => contact.userId === userId && contact.isRecent)
      .sort(
        (a, b) =>
          (b.lastUsed?.getTime() ?? 0) - (a.lastUsed?.getTime() ?? 0),
      );
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = this.contactId++;
    // Seed data may carry an explicit lastUsed even though the insert
    // schema omits it; honor it when present.
    const providedLastUsed = (insertContact as { lastUsed?: Date }).lastUsed;
    const contact: Contact = {
      ...insertContact,
      id,
      contactUserId: insertContact.contactUserId ?? null,
      avatar: insertContact.avatar ?? null,
      isRecent: insertContact.isRecent ?? true,
      lastUsed: providedLastUsed ?? new Date(),
    };
    this.contacts.set(id, contact);
    return contact;
  }
  
  // Bill category methods
  async getBillCategories(): Promise<BillCategory[]> {
    return Array.from(this.billCategories.values());
  }

  async createBillCategory(insertCategory: InsertBillCategory): Promise<BillCategory> {
    const id = this.billCategoryId++;
    const category: BillCategory = { ...insertCategory, id };
    this.billCategories.set(id, category);
    return category;
  }
  
  // Offer methods
  async getOffers(): Promise<Offer[]> {
    const now = new Date();
    return Array.from(this.offers.values())
      .filter(offer => !offer.expiresAt || offer.expiresAt > now);
  }

  async createOffer(insertOffer: InsertOffer): Promise<Offer> {
    const id = this.offerId++;
    const offer: Offer = {
      ...insertOffer,
      id,
      expiresAt: insertOffer.expiresAt ?? null,
    };
    this.offers.set(id, offer);
    return offer;
  }
}

// Create and export the DatabaseStorage instance
export class DatabaseStorage implements IStorage {
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }
  
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByUpiId(upiId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.upiId, upiId));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }
  
  // Transaction methods
  async getTransaction(id: number): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async getTransactionsByUserId(userId: number): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.timestamp));
  }

  async createTransaction(insertTx: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(insertTx).returning();
    return transaction;
  }
  
  // Merchant methods
  async getMerchant(id: number): Promise<Merchant | undefined> {
    const [merchant] = await db.select().from(merchants).where(eq(merchants.id, id));
    return merchant || undefined;
  }

  async getMerchants(filter?: string): Promise<Merchant[]> {
    const conditions = [];

    if (filter === "rating") {
      conditions.push(gte(merchants.rating, 4));
    }

    if (filter === "open") {
      conditions.push(eq(merchants.isOpen, true));
    }

    if (filter === "offers") {
      conditions.push(sql`${merchants.offer} IS NOT NULL`);
    }

    if (conditions.length === 0) {
      return await db.select().from(merchants);
    }

    return await db
      .select()
      .from(merchants)
      .where(and(...conditions));
  }

  async createMerchant(insertMerchant: InsertMerchant): Promise<Merchant> {
    const [merchant] = await db.insert(merchants).values(insertMerchant).returning();
    return merchant;
  }
  
  // Contact methods
  async getContact(id: number): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact || undefined;
  }

  async getRecentContactsByUserId(userId: number): Promise<Contact[]> {
    return await db
      .select()
      .from(contacts)
      .where(and(
        eq(contacts.userId, userId),
        eq(contacts.isRecent, true)
      ))
      .orderBy(desc(contacts.lastUsed));
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const [contact] = await db.insert(contacts).values(insertContact).returning();
    return contact;
  }
  
  // Bill category methods
  async getBillCategories(): Promise<BillCategory[]> {
    return await db.select().from(billCategories);
  }

  async createBillCategory(insertCategory: InsertBillCategory): Promise<BillCategory> {
    const [category] = await db.insert(billCategories).values(insertCategory).returning();
    return category;
  }
  
  // Offer methods
  async getOffers(): Promise<Offer[]> {
    const now = new Date();
    return await db
      .select()
      .from(offers)
      .where(or(
        sql`${offers.expiresAt} IS NULL`,
        gt(offers.expiresAt, now)
      ));
  }

  async createOffer(insertOffer: InsertOffer): Promise<Offer> {
    const [offer] = await db.insert(offers).values(insertOffer).returning();
    return offer;
  }
}

// Use PostgreSQL when DATABASE_URL is configured; otherwise fall back to
// the seeded in-memory demo storage so the app runs anywhere with no setup.
export const storage: IStorage = hasDatabase
  ? new DatabaseStorage()
  : new MemStorage();

console.log(
  hasDatabase
    ? "[storage] Using PostgreSQL (DatabaseStorage)"
    : "[storage] Using in-memory demo storage (MemStorage) — data resets on restart",
);
