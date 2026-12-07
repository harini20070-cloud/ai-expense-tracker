import { dataService } from '../services/dataService.js';
import { EXPENSE_CATEGORIES } from '../models/Expense.js';

export const getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // 1. Current month date boundaries
    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999);

    // 2. Today's date boundaries
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    // Fetch all expenses for this user for current month
    const { expenses: monthExpenses, total: totalTransactions } = await dataService.getExpenses({
      userId,
      startDate: startOfMonth.toISOString(),
      endDate: endOfMonth.toISOString(),
      limit: 5000
    });

    // Fetch recent 5 expenses (all time)
    const { expenses: recentExpenses } = await dataService.getExpenses({
      userId,
      sortBy: 'date',
      sortOrder: 'desc',
      limit: 5
    });

    // 3. Today's expenses
    const todayExpensesList = monthExpenses.filter((e) => {
      const expDate = new Date(e.date);
      return expDate >= startOfToday && expDate <= endOfToday;
    });
    const todayExpenses = todayExpensesList.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

    // 4. Total monthly expenses
    const totalMonthlyExpenses = monthExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

    // 5. Monthly budget & remaining budget
    const budgetDoc = await dataService.getBudget(userId, currentMonth, currentYear);
    const monthlyBudget = budgetDoc ? budgetDoc.amount : 0;
    const remainingBudget = monthlyBudget > 0 ? monthlyBudget - totalMonthlyExpenses : 0;
    const budgetUsagePercentage = monthlyBudget > 0 ? (totalMonthlyExpenses / monthlyBudget) * 100 : 0;

    let budgetStatus = 'normal';
    if (monthlyBudget > 0) {
      if (totalMonthlyExpenses > monthlyBudget) {
        budgetStatus = 'exceeded';
      } else if (budgetUsagePercentage >= 80) {
        budgetStatus = 'warning';
      }
    }

    // 6. Category-wise breakdown
    const categoryTotals = {};
    EXPENSE_CATEGORIES.forEach((cat) => {
      categoryTotals[cat] = 0;
    });

    monthExpenses.forEach((e) => {
      if (categoryTotals[e.category] !== undefined) {
        categoryTotals[e.category] += parseFloat(e.amount) || 0;
      } else {
        categoryTotals[e.category] = parseFloat(e.amount) || 0;
      }
    });

    const categoryBreakdown = Object.keys(categoryTotals)
      .map((cat) => ({
        category: cat,
        amount: parseFloat(categoryTotals[cat].toFixed(2)),
        percentage:
          totalMonthlyExpenses > 0
            ? parseFloat(((categoryTotals[cat] / totalMonthlyExpenses) * 100).toFixed(1))
            : 0
      }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    // 7. Highest spending category
    const highestSpendingCategory =
      categoryBreakdown.length > 0
        ? {
            category: categoryBreakdown[0].category,
            amount: categoryBreakdown[0].amount,
            percentage: categoryBreakdown[0].percentage
          }
        : { category: 'None', amount: 0, percentage: 0 };

    // 8. Daily spending chart data for current month
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const dailyMap = {};
    for (let day = 1; day <= daysInMonth; day++) {
      dailyMap[day] = 0;
    }

    monthExpenses.forEach((e) => {
      const expDate = new Date(e.date);
      const day = expDate.getDate();
      if (dailyMap[day] !== undefined) {
        dailyMap[day] += parseFloat(e.amount) || 0;
      }
    });

    const spendingTrend = Object.keys(dailyMap).map((d) => ({
      day: `Day ${d}`,
      dateNum: parseInt(d),
      amount: parseFloat(dailyMap[d].toFixed(2))
    }));

    return res.json({
      success: true,
      data: {
        metrics: {
          totalMonthlyExpenses: parseFloat(totalMonthlyExpenses.toFixed(2)),
          todayExpenses: parseFloat(todayExpenses.toFixed(2)),
          monthlyBudget: parseFloat(monthlyBudget.toFixed(2)),
          remainingBudget: parseFloat(remainingBudget.toFixed(2)),
          budgetUsagePercentage: parseFloat(budgetUsagePercentage.toFixed(1)),
          budgetStatus,
          highestSpendingCategory,
          totalTransactions: monthExpenses.length
        },
        categoryBreakdown,
        spendingTrend,
        recentTransactions: recentExpenses
      }
    });
  } catch (error) {
    console.error('getDashboardData error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
