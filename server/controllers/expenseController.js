import { dataService } from '../services/dataService.js';
import { EXPENSE_CATEGORIES } from '../models/Expense.js';

export const getExpenses = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const {
      category,
      startDate,
      endDate,
      search,
      sortBy = 'date',
      sortOrder = 'desc',
      page = 1,
      limit = 50
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const result = await dataService.getExpenses({
      userId,
      category,
      startDate,
      endDate,
      search,
      sortBy,
      sortOrder,
      limit: Number(limit),
      skip
    });

    return res.json({
      success: true,
      data: result.expenses,
      pagination: {
        total: result.total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(result.total / Number(limit)) || 1
      }
    });
  } catch (error) {
    console.error('getExpenses error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getExpenseById = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const expense = await dataService.getExpenseById(req.params.id, userId);

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    return res.json({ success: true, data: expense });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createExpense = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { amount, category, description, date } = req.body;

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid positive amount is required' });
    }

    if (!category || !EXPENSE_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`
      });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({ success: false, message: 'Description is required' });
    }

    const newExpense = await dataService.createExpense({
      userId,
      amount: parseFloat(amount),
      category,
      description: description.trim(),
      date: date ? new Date(date) : new Date()
    });

    return res.status(201).json({
      success: true,
      message: 'Expense added successfully',
      data: newExpense
    });
  } catch (error) {
    console.error('createExpense error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { amount, category, description, date } = req.body;

    if (amount !== undefined && (isNaN(amount) || Number(amount) <= 0)) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }

    if (category !== undefined && !EXPENSE_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`
      });
    }

    const updated = await dataService.updateExpense(req.params.id, userId, {
      amount,
      category,
      description,
      date
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Expense not found or unauthorized' });
    }

    return res.json({
      success: true,
      message: 'Expense updated successfully',
      data: updated
    });
  } catch (error) {
    console.error('updateExpense error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const success = await dataService.deleteExpense(req.params.id, userId);

    if (!success) {
      return res.status(404).json({ success: false, message: 'Expense not found or unauthorized' });
    }

    return res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('deleteExpense error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
