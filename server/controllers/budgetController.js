import { dataService } from '../services/dataService.js';

export const getBudget = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const now = new Date();
    const month = req.query.month ? parseInt(req.query.month) : now.getMonth() + 1;
    const year = req.query.year ? parseInt(req.query.year) : now.getFullYear();

    // Find budget for requested month/year
    const budget = await dataService.getBudget(userId, month, year);

    // Calculate total expenses for this month/year
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const { expenses } = await dataService.getExpenses({
      userId,
      startDate: startOfMonth.toISOString(),
      endDate: endOfMonth.toISOString(),
      limit: 10000
    });

    const totalSpent = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
    const budgetAmount = budget ? budget.amount : 0;
    const remainingBudget = budget ? budgetAmount - totalSpent : 0;
    const usagePercentage = budgetAmount > 0 ? (totalSpent / budgetAmount) * 100 : 0;

    let status = 'normal';
    if (budgetAmount > 0) {
      if (totalSpent > budgetAmount) {
        status = 'exceeded';
      } else if (usagePercentage >= 80) {
        status = 'warning';
      }
    }

    return res.json({
      success: true,
      data: {
        budget: budget || null,
        month,
        year,
        budgetAmount,
        totalSpent: parseFloat(totalSpent.toFixed(2)),
        remainingBudget: parseFloat(remainingBudget.toFixed(2)),
        usagePercentage: parseFloat(usagePercentage.toFixed(1)),
        status
      }
    });
  } catch (error) {
    console.error('getBudget error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const setBudget = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { amount, month, year } = req.body;
    const now = new Date();

    const targetMonth = month ? parseInt(month) : now.getMonth() + 1;
    const targetYear = year ? parseInt(year) : now.getFullYear();

    if (amount === undefined || isNaN(amount) || Number(amount) < 0) {
      return res.status(400).json({ success: false, message: 'Valid budget amount is required (>= 0)' });
    }

    if (targetMonth < 1 || targetMonth > 12) {
      return res.status(400).json({ success: false, message: 'Month must be between 1 and 12' });
    }

    const budget = await dataService.setBudget({
      userId,
      month: targetMonth,
      year: targetYear,
      amount: parseFloat(amount)
    });

    return res.json({
      success: true,
      message: 'Budget saved successfully',
      data: budget
    });
  } catch (error) {
    console.error('setBudget error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllBudgets = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const budgets = await dataService.getAllBudgetsForUser(userId);
    return res.json({ success: true, data: budgets });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
