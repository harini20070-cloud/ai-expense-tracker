import { dataService } from './dataService.js';

export const seedSampleDataForUser = async (userId) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // Set default monthly budget
  await dataService.setBudget({
    userId,
    month: currentMonth,
    year: currentYear,
    amount: 1400.00
  });

  // Helper to generate dates in current month
  const makeDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d;
  };

  const sampleExpenses = [
    { amount: 84.50, category: 'Food', description: 'Trader Joe\'s Weekly Groceries', date: makeDate(1) },
    { amount: 15.99, category: 'Entertainment', description: 'Netflix Premium Subscription', date: makeDate(2) },
    { amount: 48.00, category: 'Travel', description: 'Gasoline Station Refill', date: makeDate(3) },
    { amount: 110.25, category: 'Bills', description: 'City Electric & Power Utility', date: makeDate(4) },
    { amount: 62.40, category: 'Food', description: 'Dinner with Colleagues at Thai House', date: makeDate(5) },
    { amount: 129.99, category: 'Shopping', description: 'Mechanical Keyboard for Office', date: makeDate(6) },
    { amount: 24.50, category: 'Healthcare', description: 'Walgreens Pharmacy Medication', date: makeDate(7) },
    { amount: 29.99, category: 'Education', description: 'Full-Stack Web Masterclass', date: makeDate(8) },
    { amount: 12.75, category: 'Food', description: 'Artisan Coffee & Croissant', date: makeDate(9) },
    { amount: 35.00, category: 'Travel', description: 'Lyft Ride to Downtown', date: makeDate(10) },
    { amount: 75.00, category: 'Bills', description: 'Fiber Internet Service', date: makeDate(11) },
    { amount: 18.50, category: 'Other', description: 'Home Depot Hardware Supplies', date: makeDate(12) },
    { amount: 32.00, category: 'Entertainment', description: 'IMAX Cinema Movie Tickets', date: makeDate(13) },
    { amount: 95.00, category: 'Healthcare', description: 'Annual Health Checkup Co-pay', date: makeDate(14) },
    { amount: 72.80, category: 'Food', description: 'Whole Foods Market Produce', date: makeDate(15) },
    { amount: 55.00, category: 'Bills', description: 'Mobile Unlimited Plan', date: makeDate(16) },
    { amount: 85.00, category: 'Shopping', description: 'Winter Jacket & Apparel', date: makeDate(18) },
    { amount: 45.00, category: 'Education', description: 'System Design Architecture Books', date: makeDate(20) },
    { amount: 22.00, category: 'Food', description: 'Chipotle Lunch Bowl', date: makeDate(22) },
    { amount: 10.99, category: 'Entertainment', description: 'Spotify Music Duo Subscription', date: makeDate(25) }
  ];

  for (const item of sampleExpenses) {
    await dataService.createExpense({
      userId,
      amount: item.amount,
      category: item.category,
      description: item.description,
      date: item.date
    });
  }

  return { count: sampleExpenses.length, budget: 1400.00 };
};
