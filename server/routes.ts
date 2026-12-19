import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, InsufficientFundsError, UserNotFoundError } from "./storage";
import { hasDatabase, checkDatabaseHealth } from "./db";
import { z } from "zod";
import {
  insertTransactionSchema,
  insertContactSchema,
} from "@shared/schema";

// POST /api/transactions payload: stricter than the raw insert schema —
// the amount must be a positive, finite number and the type a known enum.
const createTransactionSchema = insertTransactionSchema.extend({
  userId: z.number().int().positive(),
  type: z.enum(["credit", "debit"]),
  amount: z
    .number()
    .finite("Amount must be a finite number")
    .positive("Amount must be greater than 0"),
  title: z.string().trim().min(1, "Title is required"),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check: reports the active storage backend, and when
  // PostgreSQL is configured, actually probes it (timed SELECT 1).
  // A configured-but-unreachable database returns 503.
  app.get("/api/health", async (_req, res) => {
    if (!hasDatabase) {
      return res.json({ ok: true, storage: "memory" });
    }
    const healthy = await checkDatabaseHealth();
    if (!healthy) {
      return res.status(503).json({
        ok: false,
        storage: "postgres",
        message: "Database is configured but unreachable",
      });
    }
    return res.json({ ok: true, storage: "postgres" });
  });

  // API routes
  app.get("/api/wallet", async (req, res) => {
    try {
      // Get first available user - more robust approach
      const users = await storage.getAllUsers();
      if (!users || users.length === 0) {
        return res.status(404).json({ message: "No users found" });
      }
      
      const user = users[0]; // Use first user
      
      res.json({
        balance: user.walletBalance,
        percentChange: 9.5, // Mock monthly change
      });
    } catch (error) {
      console.error("Error fetching wallet data:", error);
      res.status(500).json({ message: "Error fetching wallet data" });
    }
  });

  app.get("/api/contacts/recent", async (req, res) => {
    try {
      // Get first available user
      const users = await storage.getAllUsers();
      if (!users || users.length === 0) {
        return res.status(404).json({ message: "No users found" });
      }
      
      const user = users[0];
      const contacts = await storage.getRecentContactsByUserId(user.id);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching recent contacts:", error);
      res.status(500).json({ message: "Error fetching recent contacts" });
    }
  });

  app.get("/api/merchants", async (req, res) => {
    try {
      const filter = req.query.filter as string | undefined;
      const merchants = await storage.getMerchants(filter);
      res.json(merchants);
    } catch (error) {
      res.status(500).json({ message: "Error fetching merchants" });
    }
  });

  app.get("/api/transactions", async (req, res) => {
    try {
      // Get first available user
      const users = await storage.getAllUsers();
      if (!users || users.length === 0) {
        return res.status(404).json({ message: "No users found" });
      }
      
      const user = users[0];
      const filter = req.query.filter as string | undefined;
      const transactions = await storage.getTransactionsByUserId(user.id);
      
      // Filter transactions if needed
      let filteredTransactions = transactions;
      if (filter === "in") {
        filteredTransactions = transactions.filter(tx => tx.type === "credit");
      } else if (filter === "out") {
        filteredTransactions = transactions.filter(tx => tx.type === "debit");
      }
      
      // Group transactions by date
      const groupedTransactions: Record<string, any[]> = {};
      
      filteredTransactions.forEach(tx => {
        // Handle null timestamps safely
        const txDate = tx.timestamp || new Date();
        const date = txDate.toDateString() === new Date().toDateString() 
          ? "Today" 
          : txDate.toDateString() === new Date(Date.now() - 86400000).toDateString()
            ? "Yesterday"
            : txDate.toLocaleDateString();
        
        if (!groupedTransactions[date]) {
          groupedTransactions[date] = [];
        }
        
        groupedTransactions[date].push({
          ...tx,
          date: txDate.toLocaleDateString(),
          time: txDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      });
      
      res.json(groupedTransactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Error fetching transactions" });
    }
  });

  app.get("/api/bill-categories", async (req, res) => {
    try {
      const categories = await storage.getBillCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Error fetching bill categories" });
    }
  });

  app.get("/api/offers", async (req, res) => {
    try {
      const offers = await storage.getOffers();
      res.json(offers);
    } catch (error) {
      res.status(500).json({ message: "Error fetching offers" });
    }
  });

  app.get("/api/user/profile", async (req, res) => {
    try {
      // Get first available user
      const users = await storage.getAllUsers();
      if (!users || users.length === 0) {
        return res.status(404).json({ message: "No users found" });
      }
      
      const user = users[0];
      
      // Return only necessary profile info
      res.json({
        id: user.id,
        name: user.name,
        upiId: user.upiId,
        avatar: user.avatar,
        isPrimeMember: user.isPrimeMember,
        rewardPoints: user.rewardPoints,
        city: user.city,
      });
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Error fetching user profile" });
    }
  });

  // Post endpoints
  app.post("/api/transactions", async (req, res) => {
    try {
      const transactionData = createTransactionSchema.parse(req.body);
      // Balance update + funds check happen atomically in storage.
      const transaction = await storage.createTransactionWithBalance(transactionData);
      res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid transaction data", errors: error.errors });
      }
      if (error instanceof InsufficientFundsError || error instanceof UserNotFoundError) {
        return res.status(400).json({ message: error.message });
      }
      console.error("Error creating transaction:", error);
      res.status(500).json({ message: "Error creating transaction" });
    }
  });

  app.post("/api/contacts", async (req, res) => {
    try {
      const contactData = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(contactData);
      res.status(201).json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid contact data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating contact" });
    }
  });

  // Unknown API routes get a JSON 404 instead of falling through to
  // the SPA/static catch-all.
  app.use("/api", (_req, res) => {
    res.status(404).json({ message: "Not found" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
