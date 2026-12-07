import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dashboardService } from '../services/dashboardService';
import { seedService } from '../services/seedService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { CATEGORY_CONFIG } from '../utils/categories';
import StatCard from '../components/StatCard';
import CategoryBadge from '../components/CategoryBadge';
import EmptyState from '../components/EmptyState';
import {
  Wallet,
  Calendar,
  PiggyBank,
  TrendingDown,
  Sparkles,
  ArrowUpRight,
  Plus,
  Loader2,
  AlertTriangle,
  Receipt,
  Layers,
  ChevronRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function DashboardPage() {
  const { openAddExpenseModal } = useOutletContext();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await dashboardService.getDashboardData();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();

    const handleUpdate = () => {
      fetchDashboard();
    };

    window.addEventListener('smartspend_expense_updated', handleUpdate);
    return () => window.removeEventListener('smartspend_expense_updated', handleUpdate);
  }, [fetchDashboard]);

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      await seedService.seedDemoData();
      addToast('Realistic sample expenses and budget seeded!', 'success');
      await fetchDashboard();
    } catch (err) {
      addToast(err.message || 'Failed to seed sample data', 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-500">Loading your financial dashboard...</p>
      </div>
    );
  }

  const { metrics, categoryBreakdown, spendingTrend, recentTransactions } = data || {};
  const currency = user?.currency || 'USD';

  // Budget status badge config
  const getBudgetBadge = () => {
    if (!metrics || metrics.monthlyBudget <= 0) {
      return { text: 'No Budget Set', type: 'default' };
    }
    if (metrics.budgetStatus === 'exceeded') {
      return { text: `Exceeded by ${metrics.budgetUsagePercentage}%`, type: 'danger' };
    }
    if (metrics.budgetStatus === 'warning') {
      return { text: `Caution: ${metrics.budgetUsagePercentage}% Used`, type: 'warning' };
    }
    return { text: `${metrics.budgetUsagePercentage}% Used (Healthy)`, type: 'success' };
  };

  const budgetBadge = getBudgetBadge();

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Member'} 👋
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Here is your spending overview and financial trajectory for this month.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {(!metrics || metrics.totalTransactions === 0) && (
            <button
              onClick={handleSeedData}
              disabled={seeding}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-xl transition-all shadow-xs"
            >
              {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              Seed Demo Data
            </button>
          )}

          <button
            onClick={openAddExpenseModal}
            className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-700 hover:to-emerald-700 rounded-xl shadow-sm hover:shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* 6 Key Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Monthly Spending"
          value={formatCurrency(metrics?.totalMonthlyExpenses || 0, currency)}
          subtitle="Total spent this month"
          icon={Wallet}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          gradient="from-emerald-500/10 to-teal-500/5"
        />

        <StatCard
          title="Today's Spending"
          value={formatCurrency(metrics?.todayExpenses || 0, currency)}
          subtitle="Outflow logged today"
          icon={Calendar}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          gradient="from-blue-500/10 to-sky-500/5"
        />

        <StatCard
          title="Monthly Budget"
          value={metrics?.monthlyBudget > 0 ? formatCurrency(metrics.monthlyBudget, currency) : 'Not Set'}
          subtitle={metrics?.monthlyBudget > 0 ? 'Monthly target cap' : 'Tap to define goal'}
          icon={PiggyBank}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          gradient="from-purple-500/10 to-violet-500/5"
          badgeText={budgetBadge.text}
          badgeType={budgetBadge.type}
        />

        <StatCard
          title="Remaining Budget"
          value={
            metrics?.monthlyBudget > 0
              ? formatCurrency(metrics.remainingBudget, currency)
              : 'N/A'
          }
          subtitle={
            metrics?.remainingBudget >= 0
              ? 'Available to spend'
              : 'Over budget limit'
          }
          icon={TrendingDown}
          iconBg={metrics?.remainingBudget >= 0 ? 'bg-teal-50' : 'bg-rose-50'}
          iconColor={metrics?.remainingBudget >= 0 ? 'text-teal-600' : 'text-rose-600'}
          gradient={metrics?.remainingBudget >= 0 ? 'from-teal-500/10 to-emerald-500/5' : 'from-rose-500/10 to-red-500/5'}
        />

        <StatCard
          title="Top Category"
          value={metrics?.highestSpendingCategory?.category || 'None'}
          subtitle={
            metrics?.highestSpendingCategory?.amount > 0
              ? `${formatCurrency(metrics.highestSpendingCategory.amount, currency)} (${metrics.highestSpendingCategory.percentage}%)`
              : 'No expenses logged'
          }
          icon={Layers}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          gradient="from-amber-500/10 to-orange-500/5"
        />

        <StatCard
          title="Transactions"
          value={metrics?.totalTransactions || 0}
          subtitle="Recorded this month"
          icon={Receipt}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          gradient="from-indigo-500/10 to-violet-500/5"
        />
      </div>

      {/* Budget Progress Bar Banner */}
      {metrics?.monthlyBudget > 0 && (
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <PiggyBank className="w-4 h-4 text-brand-600" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Monthly Budget Utilization
              </span>
            </div>
            <span className="text-xs font-semibold text-slate-600">
              {formatCurrency(metrics.totalMonthlyExpenses, currency)} / {formatCurrency(metrics.monthlyBudget, currency)}
            </span>
          </div>

          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                metrics.budgetStatus === 'exceeded'
                  ? 'bg-gradient-to-r from-rose-500 to-red-600'
                  : metrics.budgetStatus === 'warning'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                  : 'bg-gradient-to-r from-brand-500 to-emerald-400'
              }`}
              style={{ width: `${Math.min(metrics.budgetUsagePercentage, 100)}%` }}
            />
          </div>

          {metrics.budgetStatus === 'exceeded' && (
            <p className="flex items-center gap-1.5 text-xs text-rose-600 font-semibold mt-2">
              <AlertTriangle className="w-3.5 h-3.5" />
              Warning: You have exceeded your monthly budget by {formatCurrency(Math.abs(metrics.remainingBudget), currency)}.
            </p>
          )}
        </div>
      )}

      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Spending Trend Area Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white/90 backdrop-blur-md rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800">Monthly Spending Trend</h3>
              <p className="text-xs text-slate-400">Daily spending breakdown across current month</p>
            </div>
            <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
              {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
            </span>
          </div>

          <div className="h-72 w-full mt-auto">
            {spendingTrend && spendingTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spendingTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="dateNum"
                    tickLine={false}
                    stroke="#94a3b8"
                    fontSize={11}
                    tickFormatter={(v) => `D${v}`}
                  />
                  <YAxis
                    tickLine={false}
                    stroke="#94a3b8"
                    fontSize={11}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-xl border border-slate-800">
                            <p className="text-slate-400 font-medium">Day {d.dateNum}</p>
                            <p className="text-sm font-bold text-brand-400 mt-0.5">
                              {formatCurrency(d.amount, currency)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#spendGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No spending data" description="Log expenses to see daily spending trend" />
            )}
          </div>
        </div>

        {/* Category Breakdown Donut Chart (1 Col) */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-base font-bold text-slate-800">Category Share</h3>
              <p className="text-xs text-slate-400">Distribution by expense category</p>
            </div>
          </div>

          <div className="h-64 w-full flex items-center justify-center my-auto">
            {categoryBreakdown && categoryBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {categoryBreakdown.map((entry) => (
                      <Cell
                        key={entry.category}
                        fill={CATEGORY_CONFIG[entry.category]?.chartColor || '#64748b'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-xl border border-slate-800">
                            <p className="font-bold flex items-center gap-1.5">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: CATEGORY_CONFIG[d.category]?.chartColor }}
                              />
                              {d.category}
                            </p>
                            <p className="text-slate-300 mt-1">
                              {formatCurrency(d.amount, currency)} ({d.percentage}%)
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                title="No categories"
                description="Add an expense to view category distribution"
              />
            )}
          </div>

          {/* Mini Legend List */}
          {categoryBreakdown && categoryBreakdown.length > 0 && (
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 max-h-28 overflow-y-auto">
              {categoryBreakdown.slice(0, 4).map((c) => (
                <div key={c.category} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: CATEGORY_CONFIG[c.category]?.chartColor }}
                    />
                    <span className="text-slate-600 truncate">{c.category}</span>
                  </div>
                  <span className="font-semibold text-slate-800">{c.percentage}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Recent Transactions & AI Spotlight Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions List (2 Cols) */}
        <div className="lg:col-span-2 bg-white/90 backdrop-blur-md rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800">Recent Transactions</h3>
              <p className="text-xs text-slate-400">Your latest logged payments and expenses</p>
            </div>
            <Link
              to="/expenses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
            >
              View All Expenses
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {recentTransactions && recentTransactions.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {recentTransactions.map((tx) => (
                <div key={tx._id || tx.id} className="py-3 flex items-center justify-between hover:bg-slate-50/60 px-2 rounded-xl transition-colors">
                  <div className="flex items-center gap-3">
                    <CategoryBadge category={tx.category} size="md" />
                    <div>
                      <p className="text-sm font-bold text-slate-800 leading-tight">{tx.description}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{formatDate(tx.date)}</p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-slate-900">
                    -{formatCurrency(tx.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No transactions yet"
              description="Start recording expenses to track your spending habits."
              actionLabel="Add Your First Expense"
              onAction={openAddExpenseModal}
            />
          )}
        </div>

        {/* AI Quick Assistant Spotlight (1 Col) */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-5 border border-slate-800 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-ai-500/20 blur-3xl rounded-full pointer-events-none" />

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ai-500/20 border border-ai-500/30 text-ai-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              SmartSpend Intelligence
            </div>
            <h3 className="text-lg font-bold tracking-tight">Need spending advice?</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Our AI analysis examines your transaction patterns to surface potential savings, identify impulsive spending, and answer financial questions.
            </p>
          </div>

          <div className="space-y-2 mt-6">
            <Link
              to="/ai-insights"
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold transition-all group"
            >
              <span>View AI Spending Analysis</span>
              <ArrowUpRight className="w-4 h-4 text-brand-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            <Link
              to="/ai-assistant"
              className="w-full flex items-center justify-between p-3 rounded-xl bg-ai-600 hover:bg-ai-500 text-xs font-bold text-white transition-all shadow-md shadow-ai-900/40"
            >
              <span>Chat with AI Assistant</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
