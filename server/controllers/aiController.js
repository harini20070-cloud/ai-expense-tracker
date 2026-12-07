import { dataService } from '../services/dataService.js';
import { aiService } from '../services/aiService.js';
import { EXPENSE_CATEGORIES } from '../models/Expense.js';

export const analyzeExpenses = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const now = new Date();
    const month = req.query.month ? parseInt(req.query.month) : now.getMonth() + 1;
    const year = req.query.year ? parseInt(req.query.year) : now.getFullYear();

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const { expenses } = await dataService.getExpenses({
      userId,
      startDate: startOfMonth.toISOString(),
      endDate: endOfMonth.toISOString(),
      limit: 1000
    });

    const budget = await dataService.getBudget(userId, month, year);
    const totalSpent = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

    const categoryTotals = {};
    EXPENSE_CATEGORIES.forEach((cat) => {
      categoryTotals[cat] = 0;
    });
    expenses.forEach((e) => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + (parseFloat(e.amount) || 0);
    });

    const categoryBreakdown = Object.keys(categoryTotals)
      .map((cat) => ({
        category: cat,
        amount: parseFloat(categoryTotals[cat].toFixed(2)),
        percentage: totalSpent > 0 ? parseFloat(((categoryTotals[cat] / totalSpent) * 100).toFixed(1)) : 0
      }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    const insights = await aiService.analyzeExpenses({
      expenses,
      budget,
      totalSpent,
      categoryBreakdown,
      currency: req.user.currency || '$'
    });

    return res.json({
      success: true,
      data: insights
    });
  } catch (error) {
    console.error('analyzeExpenses controller error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const chatAssistant = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const { expenses } = await dataService.getExpenses({
      userId,
      startDate: startOfMonth.toISOString(),
      endDate: endOfMonth.toISOString(),
      limit: 1000
    });

    const budget = await dataService.getBudget(userId, month, year);
    const totalSpent = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

    const categoryTotals = {};
    EXPENSE_CATEGORIES.forEach((cat) => {
      categoryTotals[cat] = 0;
    });
    expenses.forEach((e) => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + (parseFloat(e.amount) || 0);
    });

    const categoryBreakdown = Object.keys(categoryTotals)
      .map((cat) => ({
        category: cat,
        amount: parseFloat(categoryTotals[cat].toFixed(2)),
        percentage: totalSpent > 0 ? parseFloat(((categoryTotals[cat] / totalSpent) * 100).toFixed(1)) : 0
      }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    const answer = await aiService.chatWithAssistant({
      message,
      expenses,
      budget,
      totalSpent,
      categoryBreakdown,
      currency: req.user.currency || '$'
    });

    return res.json({
      success: true,
      data: {
        reply: answer
      }
    });
  } catch (error) {
    console.error('chatAssistant controller error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
