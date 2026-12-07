import { dataService } from '../services/dataService.js';
import { EXPENSE_CATEGORIES } from '../models/Expense.js';

export const getReportsData = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const now = new Date();
    const selectedMonth = req.query.month ? parseInt(req.query.month) : now.getMonth() + 1;
    const selectedYear = req.query.year ? parseInt(req.query.year) : now.getFullYear();

    // 1. Current selected month boundaries
    const startOfSelectedMonth = new Date(selectedYear, selectedMonth - 1, 1);
    const endOfSelectedMonth = new Date(selectedYear, selectedMonth, 0, 23, 59, 59, 999);

    // 2. Previous month boundaries for comparison
    let prevMonth = selectedMonth - 1;
    let prevYear = selectedYear;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear = selectedYear - 1;
    }
    const startOfPrevMonth = new Date(prevYear, prevMonth - 1, 1);
    const endOfPrevMonth = new Date(prevYear, prevMonth, 0, 23, 59, 59, 999);

    // Fetch selected month expenses
    const { expenses: currentExpenses } = await dataService.getExpenses({
      userId,
      startDate: startOfSelectedMonth.toISOString(),
      endDate: endOfSelectedMonth.toISOString(),
      limit: 5000
    });

    // Fetch previous month expenses
    const { expenses: prevExpenses } = await dataService.getExpenses({
      userId,
      startDate: startOfPrevMonth.toISOString(),
      endDate: endOfPrevMonth.toISOString(),
      limit: 5000
    });

    // Fetch all expenses for 6-month historical trend
    const sixMonthsAgo = new Date(selectedYear, selectedMonth - 6, 1);
    const { expenses: historyExpenses } = await dataService.getExpenses({
      userId,
      startDate: sixMonthsAgo.toISOString(),
      endDate: endOfSelectedMonth.toISOString(),
      limit: 10000
    });

    // Calculations
    const totalSpending = currentExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
    const prevTotalSpending = prevExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    // Days elapsed so far in the month or total days if past month
    const isCurrentMonth =
      selectedMonth === now.getMonth() + 1 && selectedYear === now.getFullYear();
    const effectiveDays = isCurrentMonth ? Math.max(now.getDate(), 1) : daysInMonth;
    const averageDailySpending = totalSpending > 0 ? totalSpending / effectiveDays : 0;

    // Highest expense in selected month
    let highestExpense = null;
    currentExpenses.forEach((e) => {
      const amt = parseFloat(e.amount) || 0;
      if (!highestExpense || amt > highestExpense.amount) {
        highestExpense = {
          id: e._id || e.id,
          amount: amt,
          category: e.category,
          description: e.description,
          date: e.date
        };
      }
    });

    // Percentage change vs previous month
    let spendingChangePercent = 0;
    if (prevTotalSpending > 0) {
      spendingChangePercent = ((totalSpending - prevTotalSpending) / prevTotalSpending) * 100;
    } else if (totalSpending > 0) {
      spendingChangePercent = 100;
    }

    // Category breakdown
    const categoryTotals = {};
    EXPENSE_CATEGORIES.forEach((cat) => {
      categoryTotals[cat] = 0;
    });

    currentExpenses.forEach((e) => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + (parseFloat(e.amount) || 0);
    });

    const categoryBreakdown = Object.keys(categoryTotals)
      .map((cat) => ({
        category: cat,
        amount: parseFloat(categoryTotals[cat].toFixed(2)),
        percentage:
          totalSpending > 0
            ? parseFloat(((categoryTotals[cat] / totalSpending) * 100).toFixed(1))
            : 0
      }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    // Monthly Trend Chart (Last 6 Months)
    const monthlyTrend = [];
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(selectedYear, selectedMonth - 1 - i, 1);
      const mNum = d.getMonth() + 1;
      const yNum = d.getFullYear();
      const mLabel = `${monthNames[d.getMonth()]} ${yNum}`;

      const mStart = new Date(yNum, mNum - 1, 1);
      const mEnd = new Date(yNum, mNum, 0, 23, 59, 59, 999);

      const mExpenses = historyExpenses.filter((e) => {
        const expDate = new Date(e.date);
        return expDate >= mStart && expDate <= mEnd;
      });

      const mTotal = mExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

      monthlyTrend.push({
        month: mLabel,
        monthNum: mNum,
        year: yNum,
        total: parseFloat(mTotal.toFixed(2)),
        count: mExpenses.length
      });
    }

    return res.json({
      success: true,
      data: {
        filter: {
          month: selectedMonth,
          year: selectedYear
        },
        summary: {
          totalSpending: parseFloat(totalSpending.toFixed(2)),
          prevTotalSpending: parseFloat(prevTotalSpending.toFixed(2)),
          spendingChangePercent: parseFloat(spendingChangePercent.toFixed(1)),
          averageDailySpending: parseFloat(averageDailySpending.toFixed(2)),
          highestExpense,
          transactionCount: currentExpenses.length
        },
        categoryBreakdown,
        monthlyTrend
      }
    });
  } catch (error) {
    console.error('getReportsData error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
