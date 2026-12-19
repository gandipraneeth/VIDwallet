import { db, hasDatabase } from './db';

if (!hasDatabase) {
  console.error(
    'DATABASE_URL is not set — nothing to seed. ' +
      'The app already runs with seeded in-memory demo data; ' +
      'set DATABASE_URL (see .env.example) to seed a real PostgreSQL database.',
  );
  process.exit(1);
}
import {
  users,
  contacts,
  billCategories,
  merchants,
  offers,
  transactions,
} from '@shared/schema';

// Create a seed script function
async function seed() {
  console.log('Seeding database...');

  // Clear existing data (optional)
  // await db.delete(users);
  // ... delete other tables

  // Create default user
  try {
    const [user] = await db
      .insert(users)
      .values({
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
      })
      .returning();

    console.log('Default user created:', user.id);

    // Create contacts
    for (const contact of [
      {
        userId: user.id,
        name: "Michael Johnson",
        upiId: "michael@vididigi",
        avatar: "https://randomuser.me/api/portraits/men/32.jpg",
        isRecent: true,
        lastUsed: new Date(),
      },
      {
        userId: user.id,
        name: "Sarah Williams",
        upiId: "sarah@vididigi",
        avatar: "https://randomuser.me/api/portraits/women/44.jpg",
        isRecent: true,
        lastUsed: new Date(),
      },
      {
        userId: user.id,
        name: "David Thompson",
        upiId: "david@vididigi",
        avatar: "https://randomuser.me/api/portraits/men/67.jpg",
        isRecent: true,
        lastUsed: new Date(),
      },
    ]) {
      await db.insert(contacts).values(contact);
    }
    console.log('Contacts created');

    // Create bill categories (US-focused)
    for (const category of [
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
    ]) {
      await db.insert(billCategories).values(category);
    }
    console.log('Bill categories created (US-focused)');

    // Create merchants (popular US businesses)
    for (const merchant of [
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
    ]) {
      await db.insert(merchants).values(merchant);
    }
    console.log('Merchants created (US-focused)');

    // Create offers (US-focused)
    for (const offer of [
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
      {
        title: "No Fees",
        description: "On International Transfers",
        image: "https://images.unsplash.com/photo-1562504208-03d85cc8c23e?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
      },
      {
        title: "Refer & Earn",
        description: "$25 for Each Friend",
        image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
        expiresAt: null, // No expiration
      },
      {
        title: "Prime Benefits",
        description: "Free Upgrade for 3 Months",
        image: "https://images.unsplash.com/photo-1576267423445-b2e0074d68a4?ixlib=rb-1.2.1&auto=format&fit=crop&w=640&q=80",
        expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      },
    ]) {
      await db.insert(offers).values(offer);
    }
    console.log('Offers created (US-focused)');

    // Create transactions (US-focused)
    const todayDate = new Date();
    const yesterdayDate = new Date(todayDate);
    yesterdayDate.setDate(todayDate.getDate() - 1);
    const lastWeekDate = new Date(todayDate);
    lastWeekDate.setDate(todayDate.getDate() - 7);

    for (const tx of [
      // Today's transactions
      {
        userId: user.id,
        type: "credit",
        amount: 250,
        title: "Received from Sarah",
        note: "Dinner split",
        upiId: "sarah@vididigi",
        timestamp: new Date(new Date().setHours(14, 34, 0, 0)),
      },
      {
        userId: user.id,
        type: "debit",
        amount: 48,
        title: "Paid to Starbucks",
        note: "Coffee & pastry",
        upiId: "starbucks@vididigi",
        timestamp: new Date(new Date().setHours(10, 15, 0, 0)),
      },
      // Yesterday's transactions
      {
        userId: user.id,
        type: "debit",
        amount: 145,
        title: "ConEdison Electric",
        note: "Bill payment - April",
        upiId: "conedison@vididigi",
        timestamp: new Date(yesterdayDate.setHours(17, 20, 0, 0)),
      },
      {
        userId: user.id,
        type: "debit",
        amount: 65,
        title: "Verizon Wireless",
        note: "Monthly subscription",
        upiId: "verizon@vididigi",
        timestamp: new Date(yesterdayDate.setHours(9, 10, 0, 0)),
      },
      // Last week's transactions
      {
        userId: user.id,
        type: "debit",
        amount: 14.99,
        title: "Netflix",
        note: "Monthly subscription",
        upiId: "netflix@vididigi",
        timestamp: new Date(lastWeekDate.setHours(8, 45, 0, 0)),
      },
      {
        userId: user.id,
        type: "debit",
        amount: 12.99,
        title: "Spotify Premium",
        note: "Monthly subscription",
        upiId: "spotify@vididigi",
        timestamp: new Date(lastWeekDate.setHours(9, 30, 0, 0)),
      },
      {
        userId: user.id,
        type: "debit",
        amount: 126.75,
        title: "National Grid Gas",
        note: "Bill payment - April",
        upiId: "nationalgrid@vididigi",
        timestamp: new Date(lastWeekDate.setHours(12, 10, 0, 0)),
      },
      {
        userId: user.id,
        type: "credit",
        amount: 1250,
        title: "Payroll Deposit",
        note: "Salary - March",
        upiId: "employer@vididigi",
        timestamp: new Date(lastWeekDate.setHours(9, 0, 0, 0)),
      },
      {
        userId: user.id,
        type: "debit",
        amount: 1200,
        title: "Rent Payment",
        note: "April rent",
        upiId: "landlord@vididigi",
        timestamp: new Date(lastWeekDate.setHours(10, 25, 0, 0)),
      },
    ]) {
      await db.insert(transactions).values(tx);
    }
    console.log('Transactions created (US-focused)');

    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

// Run the seed function
seed().catch(console.error);