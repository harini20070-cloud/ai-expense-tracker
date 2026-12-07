import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { budgetService } from '../services/budgetService';
import { formatCurrency } from '../utils/formatters';
import BudgetModal from '../components/BudgetModal';
import {
  PiggyBank,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Plus,
  Loader2,
  Clock,
  ArrowRight
} from 'lucide-react';

export default function BudgetPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [budgetData, setBudgetData] = useState(null);
  const [allBudgets, setAllBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchBudgetDetails = useCallback(async () => {
    setLoading(true);
    try {
      const [currentRes, allRes] = await Promise.all([
        budgetService.getBudget(month, year),
        budgetService.getAllBudgets()
      ]);
      if (currentRes.success) {
        setBudgetData(currentRes.data);
      }
      if (allRes.success) {
        setAllBudgets(allRes.data || []);
      }
    } catch (err) {
      addToast(err.message || 'Failed to load budget', 'error');
    } finally {
      setLoading(false);
    }
  }, [month, year, addToast]);

  useEffect(() => {
    fetchBudgetDetails();

    const handleUpdate = () => fetchBudgetDetails();
    window.addEventListener('smartspend_expense_updated', handleUpdate);
    return () => window.removeEventListener('smartspend_expense_updated', handleUpdate);
  }, [fetchBudgetDetails]);

  const handleSaveBudget = async ({ amount, month: m, year: y }) => {
    try {
      await budgetService.setBudget({ amount, month: m, year: y });
      addToast('Monthly budget updated successfully!', 'success');
      setModalOpen(false);
      fetchBudgetDetails();
      window.dispatchEvent(new CustomEvent('smartspend_expense_updated'));
    } catch (err) {
      addToast(err.message || 'Failed to save budget', 'error');
    }
  };

  const currency = user?.currency || 'USD';
  const { budgetAmount = 0, totalSpent = 0, remainingBudget = 0, usagePercentage = 0, status = 'normal' } = budgetData || {};

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Monthly Budget
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Set and manage your spending limits to maintain healthy finances.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Month selector */}
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            className="py-2 px-3 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl font-medium outline-none focus:ring-2 focus:ring-brand-500/20 shadow-xs cursor-pointer"
          >
            {months.map((m, idx) => (
              <option key={m} value={idx + 1}>{m}</option>
            ))}
          </select>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-700 hover:to-emerald-700 rounded-xl shadow-sm hover:shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            {budgetAmount > 0 ? 'Edit Budget' : 'Set Budget'}
          </button>
        </div>
      </div>

      {/* Main Budget Card */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-brand-600 animate-spin mb-3" />
          <p className="text-sm font-medium text-slate-500">Loading budget overview...</p>
        </div>
      ) : (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
                <PiggyBank className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {months[month - 1]} {year} Target
                </span>
                <h3 className="text-3xl font-black text-slate-800">
                  {budgetAmount > 0 ? formatCurrency(budgetAmount, currency) : 'No Budget Set'}
                </h3>
              </div>
            </div>

            {/* Status Badge */}
            <div>
              {status === 'exceeded' ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  Budget Exceeded
                </div>
              ) : status === 'warning' ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  Caution (Over 80% Used)
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  Healthy Spending
                </div>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Spent: {formatCurrency(totalSpent, currency)} ({usagePercentage}%)</span>
              <span>Remaining: {formatCurrency(Math.max(0, remainingBudget), currency)}</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  status === 'exceeded'
                    ? 'bg-rose-500'
                    : status === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, usagePercentage)}%` }}
              />
            </div>
          </div>

          {/* 3 Metric Mini Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs text-slate-400 font-medium">Monthly Cap</span>
              <p className="text-lg font-bold text-slate-800 mt-0.5">{formatCurrency(budgetAmount, currency)}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs text-slate-400 font-medium">Total Outflow</span>
              <p className="text-lg font-bold text-slate-800 mt-0.5">{formatCurrency(totalSpent, currency)}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-xs text-slate-400 font-medium">Safe to Spend</span>
              <p className={`text-lg font-bold mt-0.5 ${remainingBudget <= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {formatCurrency(Math.max(0, remainingBudget), currency)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Budget History List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          Budget History & Previous Targets
        </h4>

        {allBudgets.length === 0 ? (
          <p className="text-xs text-slate-400 py-4">No past budget records available.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {allBudgets.map((b) => (
              <div
                key={b._id || b.id}
                onClick={() => {
                  setMonth(b.month);
                  setYear(b.year);
                }}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  b.month === month && b.year === year
                    ? 'bg-brand-50/50 border-brand-300 shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100/70 border-slate-100'
                }`}
              >
                <span className="text-xs font-bold text-slate-500">
                  {months[b.month - 1]} {b.year}
                </span>
                <p className="text-base font-black text-slate-800 mt-1">
                  {formatCurrency(b.amount, currency)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Budget Modal */}
      <BudgetModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveBudget}
        currentBudget={budgetData?.budget}
        currency={currency}
      />
    </div>
  );
}
