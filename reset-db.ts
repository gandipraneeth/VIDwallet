import { db } from './server/db';
import {
  users,
  contacts,
  billCategories,
  merchants,
  offers,
  transactions,
} from '@shared/schema';

// Reset and reseed the database
async function resetAndSeed() {
  console.log('Clearing existing data...');

  try {
    // Delete all existing data in reverse order of dependencies
    await db.delete(transactions);
    await db.delete(offers);
    await db.delete(merchants);
    await db.delete(billCategories);
    await db.delete(contacts);
    await db.delete(users);

    console.log('All tables cleared successfully');
    
    // Run the seed script
    await import('./server/seed-db');
  } catch (error) {
    console.error('Error resetting and seeding database:', error);
  }
}

// Run the function
resetAndSeed().catch(console.error);