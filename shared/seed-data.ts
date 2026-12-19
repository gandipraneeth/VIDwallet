import type {
  InsertBillCategory,
  InsertContact,
  InsertMerchant,
  InsertOffer,
  InsertTransaction,
  InsertUser,
} from "./schema";

/**
 * Single source of truth for demo seed data, shared by the in-memory
 * storage (server/storage.ts) and the PostgreSQL seed script
 * (server/seed-db.ts) so both modes start from identical data.
 *
 * The demo user's password is NOT part of this data: callers pass a
 * scrypt hash produced by server/password.ts.
 */

export function seedUser(passwordHash: string): InsertUser {
  return {
    username: "john_doe",
    password: passwordHash,
    name: "John Doe",
    upiId: "john@vididigi",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg",
    isVerified: true,
    walletBalance: 2450.75,
    isPrimeMember: true,
    rewardPoints: 245,
    city: "New York",
  };
}

export function seedContacts(userId: number): InsertContact[] {
  return [
    {
      userId,
      name: "Michael Johnson",
      upiId: "michael@vididigi",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      isRecent: true,
    },
    {
      userId,
      name: "Sarah Williams",
      upiId: "sarah@vididigi",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      isRecent: true,
    },
    {
      userId,
      name: "David Thompson",
      upiId: "david@vididigi",
      avatar: "https://randomuser.me/api/portraits/men/67.jpg",
      isRecent: true,
    },
  ];
}

export const SEED_BILL_CATEGORIES: InsertBillCategory[] = [
  { name: "Cell Phone", icon: "ri-smartphone-line", color: "blue" },
  { name: "Electricity", icon: "ri-lightbulb-line", color: "yellow" },
  { name: "Credit Card", icon: "ri-bank-card-line", color: "green" },
  { name: "Gas", icon: "ri-gas-station-line", color: "pink" },
  { name: "Water", icon: "ri-water-flash-line", color: "indigo" },
  { name: "Cable/Internet", icon: "ri-wifi-line", color: "blue" },
  { name: "Streaming", icon: "ri-netflix-line", color: "red" },
  { name: "Insurance", icon: "ri-umbrella-line", color: "green" },
  { name: "Rent", icon: "ri-home-line", color: "brown" },
  { name: "Student Loans", icon: "ri-bank-line", color: "purple" },
  { name: "Healthcare", icon: "ri-heart-pulse-line", color: "red" },
  { name: "More", icon: "ri-more-line", color: "gray" },
];

export const SEED_MERCHANTS: InsertMerchant[] = [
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
  {
    name: "Target",
    category: "Retail",
    description: "Earn 2x points on all purchases",
    image: "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
    rating: 4.4,
    distance: "2.1 mi",
    offer: "2x points",
    isOpen: true,
    upiId: "target@vididigi",
  },
  {
    name: "Chipotle",
    category: "Restaurant",
    description: "Buy one get one free on Mondays",
    image: "https://images.unsplash.com/photo-1568254183919-78a4f43a2877?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
    rating: 4.3,
    distance: "0.5 mi",
    offer: "BOGO Monday",
    isOpen: true,
    upiId: "chipotle@vididigi",
  },
  {
    name: "CVS Pharmacy",
    category: "Pharmacy",
    description: "10% off on all health products",
    image: "https://images.unsplash.com/photo-1563213126-a4273aed2016?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
    rating: 4.0,
    distance: "0.7 mi",
    offer: "10% off health",
    isOpen: true,
    upiId: "cvs@vididigi",
  },
  {
    name: "Subway",
    category: "Restaurant",
    description: "$5.99 daily special",
    image: "https://images.unsplash.com/photo-1530469912745-a215c6b256ea?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
    rating: 3.8,
    distance: "0.3 mi",
    offer: "$5.99 special",
    isOpen: true,
    upiId: "subway@vididigi",
  },
];

export function seedOffers(now: Date = new Date()): InsertOffer[] {
  const days = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);
  return [
    {
      title: "20% Cashback",
      description: "On Movie Tickets",
      image: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      expiresAt: days(30),
    },
    {
      title: "$10 Off",
      description: "On Food Delivery",
      image: "https://images.unsplash.com/photo-1559087867-ce4c91325525?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      expiresAt: days(15),
    },
    {
      title: "Spring Offer",
      description: "Earn 5x Rewards",
      image: "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      expiresAt: days(7),
    },
    {
      title: "No Fees",
      description: "On International Transfers",
      image: "https://images.unsplash.com/photo-1562504208-03d85cc8c23e?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      expiresAt: days(60),
    },
    {
      title: "Refer & Earn",
      description: "$25 for Each Friend",
      image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      expiresAt: null,
    },
    {
      title: "Prime Benefits",
      description: "Free Upgrade for 3 Months",
      image: "https://images.unsplash.com/photo-1576267423445-b2e0074d68a4?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
      expiresAt: days(10),
    },
  ];
}

export type SeedTransaction = InsertTransaction & { timestamp: Date };

export function seedTransactions(userId: number, now: Date = new Date()): SeedTransaction[] {
  const at = (base: Date, hours: number, minutes: number) => {
    const d = new Date(base);
    d.setHours(hours, minutes, 0, 0);
    return d;
  };
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const lastWeek = new Date(now);
  lastWeek.setDate(now.getDate() - 7);

  return [
    {
      userId,
      type: "credit",
      amount: 250,
      title: "Received from Sarah",
      note: "Dinner split",
      upiId: "sarah@vididigi",
      timestamp: at(now, 14, 34),
    },
    {
      userId,
      type: "debit",
      amount: 48,
      title: "Paid to Starbucks",
      note: "Coffee & pastry",
      upiId: "starbucks@vididigi",
      timestamp: at(now, 10, 15),
    },
    {
      userId,
      type: "debit",
      amount: 145,
      title: "ConEdison Electric",
      note: "Bill payment - April",
      upiId: "conedison@vididigi",
      timestamp: at(yesterday, 17, 20),
    },
    {
      userId,
      type: "debit",
      amount: 65,
      title: "Verizon Wireless",
      note: "Monthly subscription",
      upiId: "verizon@vididigi",
      timestamp: at(yesterday, 9, 10),
    },
    {
      userId,
      type: "debit",
      amount: 14.99,
      title: "Netflix",
      note: "Monthly subscription",
      upiId: "netflix@vididigi",
      timestamp: at(lastWeek, 8, 45),
    },
    {
      userId,
      type: "debit",
      amount: 12.99,
      title: "Spotify Premium",
      note: "Monthly subscription",
      upiId: "spotify@vididigi",
      timestamp: at(lastWeek, 9, 30),
    },
    {
      userId,
      type: "debit",
      amount: 126.75,
      title: "National Grid Gas",
      note: "Bill payment - April",
      upiId: "nationalgrid@vididigi",
      timestamp: at(lastWeek, 12, 10),
    },
    {
      userId,
      type: "credit",
      amount: 1250,
      title: "Payroll Deposit",
      note: "Salary - March",
      upiId: "employer@vididigi",
      timestamp: at(lastWeek, 9, 0),
    },
    {
      userId,
      type: "debit",
      amount: 1200,
      title: "Rent Payment",
      note: "April rent",
      upiId: "landlord@vididigi",
      timestamp: at(lastWeek, 10, 25),
    },
  ];
}
