import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial structure for fallback JSON database
const loadLocalDb = () => {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { users: [], expenses: [], budgets: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content || '{"users":[],"expenses":[],"budgets":[]}');
  } catch (err) {
    console.error('Error reading db.json:', err);
    return { users: [], expenses: [], budgets: [] };
  }
};

const saveLocalDb = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to db.json:', err);
  }
};

const isMongooseActive = () => mongoose.connection.readyState === 1;

export const dataService = {
  // ================= USER OPERATIONS =================
  async findUserByEmail(email) {
    const cleanEmail = email.toLowerCase().trim();
    if (isMongooseActive()) {
      return await User.findOne({ email: cleanEmail });
    }
    const db = loadLocalDb();
    const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) return null;
    return {
      ...user,
      id: user._id,
      matchPassword: async (pass) => await bcrypt.compare(pass, user.password)
    };
  },

  async findUserById(id) {
    const stringId = id.toString();
    if (isMongooseActive()) {
      return await User.findById(stringId).select('-password');
    }
    const db = loadLocalDb();
    const user = db.users.find((u) => u._id === stringId || u.id === stringId);
    if (!user) return null;
    const { password, ...safeUser } = user;
    return { ...safeUser, id: user._id };
  },

  async createUser({ name, email, password, currency = 'USD' }) {
    const cleanEmail = email.toLowerCase().trim();
    if (isMongooseActive()) {
      const newUser = await User.create({ name, email: cleanEmail, password, currency });
      return {
        _id: newUser._id.toString(),
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        currency: newUser.currency,
        createdAt: newUser.createdAt
      };
    }
    const db = loadLocalDb();
    const existing = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      throw new Error('User already exists with that email');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const _id = crypto.randomUUID();

    const newUser = {
      _id,
      id: _id,
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      currency,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    saveLocalDb(db);

    const { password: _, ...safeUser } = newUser;
    return safeUser;
  },

  async updateUser(id, updateData) {
    const stringId = id.toString();
    if (isMongooseActive()) {
      return await User.findByIdAndUpdate(stringId, updateData, { new: true }).select('-password');
    }
    const db = loadLocalDb();
    const index = db.users.findIndex((u) => u._id === stringId || u.id === stringId);
    if (index === -1) return null;

    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    }

    db.users[index] = { ...db.users[index], ...updateData };
    saveLocalDb(db);
    const { password, ...safeUser } = db.users[index];
    return safeUser;
  },

  // ================= EXPENSE OPERATIONS =================
  async getExpenses({
    userId,
    category,
    startDate,
    endDate,
    search,
    sortBy = 'date',
    sortOrder = 'desc',
    limit = 50,
    skip = 0
  }) {
    const userStr = userId.toString();

    if (isMongooseActive()) {
      const query = { userId: userStr };
      if (category && category !== 'All') {
        query.category = category;
      }
      if (startDate || endDate) {
        query.date = {};
        if (startDate) query.date.$gte = new Date(startDate);
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          query.date.$lte = end;
        }
      }
      if (search) {
        query.description = { $regex: search, $options: 'i' };
      }

      const sort = {};
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

      const total = await Expense.countDocuments(query);
      const items = await Expense.find(query)
        .sort(sort)
        .skip(Number(skip))
        .limit(Number(limit));

      return {
        expenses: items.map((e) => ({
          _id: e._id.toString(),
          id: e._id.toString(),
          userId: e.userId.toString(),
          amount: e.amount,
          category: e.category,
          description: e.description,
          date: e.date,
          createdAt: e.createdAt
        })),
        total
      };
    }

    // Local DB query
    const db = loadLocalDb();
    let list = db.expenses.filter((e) => e.userId === userStr);

    if (category && category !== 'All') {
      list = list.filter((e) => e.category.toLowerCase() === category.toLowerCase());
    }
    if (startDate) {
      const start = new Date(startDate);
      list = list.filter((e) => new Date(e.date) >= start);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      list = list.filter((e) => new Date(e.date) <= end);
    }
    if (search) {
      const term = search.toLowerCase();
      list = list.filter((e) => e.description.toLowerCase().includes(term));
    }

    // Sorting
    list.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (sortBy === 'date') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }
      if (sortOrder === 'asc') {
        return valA > valB ? 1 : valA < valB ? -1 : 0;
      }
      return valA < valB ? 1 : valA > valB ? -1 : 0;
    });

    const total = list.length;
    const paginated = list.slice(Number(skip), Number(skip) + Number(limit));

    return {
      expenses: paginated.map((e) => ({ ...e, id: e._id })),
      total
    };
  },

  async getExpenseById(id, userId) {
    const stringId = id.toString();
    const userStr = userId.toString();

    if (isMongooseActive()) {
      const exp = await Expense.findOne({ _id: stringId, userId: userStr });
      if (!exp) return null;
      return {
        _id: exp._id.toString(),
        id: exp._id.toString(),
        userId: exp.userId.toString(),
        amount: exp.amount,
        category: exp.category,
        description: exp.description,
        date: exp.date,
        createdAt: exp.createdAt
      };
    }

    const db = loadLocalDb();
    const exp = db.expenses.find(
      (e) => (e._id === stringId || e.id === stringId) && e.userId === userStr
    );
    return exp ? { ...exp, id: exp._id } : null;
  },

  async createExpense({ userId, amount, category, description, date = new Date() }) {
    const userStr = userId.toString();
    const numAmount = parseFloat(amount);
    const expenseDate = new Date(date);

    if (isMongooseActive()) {
      const exp = await Expense.create({
        userId: userStr,
        amount: numAmount,
        category,
        description: description.trim(),
        date: expenseDate
      });
      return {
        _id: exp._id.toString(),
        id: exp._id.toString(),
        userId: exp.userId.toString(),
        amount: exp.amount,
        category: exp.category,
        description: exp.description,
        date: exp.date,
        createdAt: exp.createdAt
      };
    }

    const db = loadLocalDb();
    const _id = crypto.randomUUID();
    const newExpense = {
      _id,
      id: _id,
      userId: userStr,
      amount: numAmount,
      category,
      description: description.trim(),
      date: expenseDate.toISOString(),
      createdAt: new Date().toISOString()
    };

    db.expenses.unshift(newExpense);
    saveLocalDb(db);
    return newExpense;
  },

  async updateExpense(id, userId, { amount, category, description, date }) {
    const stringId = id.toString();
    const userStr = userId.toString();

    if (isMongooseActive()) {
      const updateData = {};
      if (amount !== undefined) updateData.amount = parseFloat(amount);
      if (category !== undefined) updateData.category = category;
      if (description !== undefined) updateData.description = description.trim();
      if (date !== undefined) updateData.date = new Date(date);

      const updated = await Expense.findOneAndUpdate(
        { _id: stringId, userId: userStr },
        updateData,
        { new: true, runValidators: true }
      );
      if (!updated) return null;
      return {
        _id: updated._id.toString(),
        id: updated._id.toString(),
        userId: updated.userId.toString(),
        amount: updated.amount,
        category: updated.category,
        description: updated.description,
        date: updated.date,
        createdAt: updated.createdAt
      };
    }

    const db = loadLocalDb();
    const index = db.expenses.findIndex(
      (e) => (e._id === stringId || e.id === stringId) && e.userId === userStr
    );
    if (index === -1) return null;

    db.expenses[index] = {
      ...db.expenses[index],
      ...(amount !== undefined && { amount: parseFloat(amount) }),
      ...(category !== undefined && { category }),
      ...(description !== undefined && { description: description.trim() }),
      ...(date !== undefined && { date: new Date(date).toISOString() })
    };

    saveLocalDb(db);
    return { ...db.expenses[index], id: db.expenses[index]._id };
  },

  async deleteExpense(id, userId) {
    const stringId = id.toString();
    const userStr = userId.toString();

    if (isMongooseActive()) {
      const deleted = await Expense.findOneAndDelete({ _id: stringId, userId: userStr });
      return !!deleted;
    }

    const db = loadLocalDb();
    const initialLen = db.expenses.length;
    db.expenses = db.expenses.filter(
      (e) => !( (e._id === stringId || e.id === stringId) && e.userId === userStr )
    );
    saveLocalDb(db);
    return db.expenses.length < initialLen;
  },

  // ================= BUDGET OPERATIONS =================
  async getBudget(userId, month, year) {
    const userStr = userId.toString();
    const m = Number(month);
    const y = Number(year);

    if (isMongooseActive()) {
      const b = await Budget.findOne({ userId: userStr, month: m, year: y });
      if (!b) return null;
      return {
        _id: b._id.toString(),
        id: b._id.toString(),
        userId: b.userId.toString(),
        month: b.month,
        year: b.year,
        amount: b.amount,
        updatedAt: b.updatedAt
      };
    }

    const db = loadLocalDb();
    const found = db.budgets.find(
      (b) => b.userId === userStr && Number(b.month) === m && Number(b.year) === y
    );
    return found ? { ...found, id: found._id } : null;
  },

  async setBudget({ userId, month, year, amount }) {
    const userStr = userId.toString();
    const m = Number(month);
    const y = Number(year);
    const numAmount = parseFloat(amount);

    if (isMongooseActive()) {
      const updated = await Budget.findOneAndUpdate(
        { userId: userStr, month: m, year: y },
        { amount: numAmount, updatedAt: new Date() },
        { new: true, upsert: true, runValidators: true }
      );
      return {
        _id: updated._id.toString(),
        id: updated._id.toString(),
        userId: updated.userId.toString(),
        month: updated.month,
        year: updated.year,
        amount: updated.amount,
        updatedAt: updated.updatedAt
      };
    }

    const db = loadLocalDb();
    const index = db.budgets.findIndex(
      (b) => b.userId === userStr && Number(b.month) === m && Number(b.year) === y
    );

    if (index !== -1) {
      db.budgets[index].amount = numAmount;
      db.budgets[index].updatedAt = new Date().toISOString();
      saveLocalDb(db);
      return { ...db.budgets[index], id: db.budgets[index]._id };
    }

    const _id = crypto.randomUUID();
    const newBudget = {
      _id,
      id: _id,
      userId: userStr,
      month: m,
      year: y,
      amount: numAmount,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.budgets.push(newBudget);
    saveLocalDb(db);
    return newBudget;
  },

  async getAllBudgetsForUser(userId) {
    const userStr = userId.toString();
    if (isMongooseActive()) {
      const list = await Budget.find({ userId: userStr }).sort({ year: -1, month: -1 });
      return list.map((b) => ({
        _id: b._id.toString(),
        id: b._id.toString(),
        userId: b.userId.toString(),
        month: b.month,
        year: b.year,
        amount: b.amount,
        updatedAt: b.updatedAt
      }));
    }
    const db = loadLocalDb();
    return db.budgets.filter((b) => b.userId === userStr);
  },

  // Clear or bulk insert for seed service
  async seedExpenses(userId, expenses) {
    const userStr = userId.toString();
    for (const exp of expenses) {
      await this.createExpense({
        userId: userStr,
        amount: exp.amount,
        category: exp.category,
        description: exp.description,
        date: exp.date
      });
    }
  }
};
