import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { expenseService } from '../services/expenseService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { EXPENSE_CATEGORIES } from '../utils/categories';
import CategoryBadge from '../components/CategoryBadge';
import ExpenseModal from '../components/ExpenseModal';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import {
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  Edit2,
  Trash2,
  Receipt,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Download
} from 'lucide-react';

export default function ExpensesPage() {
  const { openAddExpenseModal } = useOutletContext();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [expenses, setExpenses] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modals state
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);

  const fetchExpenses = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        sortBy,
        sortOrder,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(selectedCategory ? { category: selectedCategory } : {})
      };
      const res = await expenseService.getExpenses(params);
      if (res.success) {
        setExpenses(res.data || []);
        setPagination(res.pagination || { total: res.data.length, page: 1, limit: 10, pages: 1 });
      }
    } catch (err) {
      addToast(err.message || 'Failed to load expenses', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, sortBy, sortOrder, addToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchExpenses(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchExpenses]);

  // Handle updates from outside (like navbar modal)
  useEffect(() => {
    const handleUpdate = () => fetchExpenses(pagination.page);
    window.addEventListener('smartspend_expense_updated', handleUpdate);
    return () => window.removeEventListener('smartspend_expense_updated', handleUpdate);
  }, [fetchExpenses, pagination.page]);

  const handleUpdateExpense = async (data) => {
    try {
      await expenseService.updateExpense(editingExpense._id || editingExpense.id, data);
      addToast('Expense updated successfully!', 'success');
      setEditingExpense(null);
      fetchExpenses(pagination.page);
      window.dispatchEvent(new CustomEvent('smartspend_expense_updated'));
    } catch (err) {
      addToast(err.message || 'Failed to update expense', 'error');
    }
  };

  const handleDeleteExpense = async () => {
    try {
      await expenseService.deleteExpense(deletingExpense._id || deletingExpense.id);
      addToast('Expense deleted successfully!', 'success');
      setDeletingExpense(null);
      fetchExpenses(pagination.page);
      window.dispatchEvent(new CustomEvent('smartspend_expense_updated'));
    } catch (err) {
      addToast(err.message || 'Failed to delete expense', 'error');
    }
  };

  const handleExportCSV = () => {
    if (expenses.length === 0) {
      addToast('No expenses to export', 'info');
      return;
    }
    const headers = ['Date', 'Description', 'Category', 'Amount', 'Currency'];
    const rows = expenses.map(e => [
      formatDate(e.date),
      `"${(e.description || '').replace(/"/g, '""')}"`,
      e.category,
      e.amount,
      user?.currency || 'USD'
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `smartspend_expenses_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Expenses exported to CSV!', 'success');
  };

  const currency = user?.currency || 'USD';

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Expenses History
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            View, search, filter, and organize all your logged transactions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Export CSV
          </button>
          <button
            onClick={openAddExpenseModal}
            className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-700 hover:to-emerald-700 rounded-xl shadow-sm hover:shadow transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search description or note..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full md:w-44 py-2 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all cursor-pointer text-slate-700"
          >
            <option value="">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={`${sortBy}_${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('_');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="w-full md:w-44 py-2 px-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all cursor-pointer text-slate-700"
          >
            <option value="date_desc">Latest Date</option>
            <option value="date_asc">Oldest Date</option>
            <option value="amount_desc">Highest Amount</option>
            <option value="amount_asc">Lowest Amount</option>
          </select>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-brand-600 animate-spin mb-3" />
            <p className="text-sm font-medium text-slate-500">Loading transactions...</p>
          </div>
        ) : expenses.length === 0 ? (
          <div className="py-12">
            <EmptyState
              title="No expenses found"
              description={search || selectedCategory ? "No expenses match your search filters." : "You haven't logged any expenses yet."}
              actionLabel="Add Expense"
              onAction={openAddExpenseModal}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-6">Description</th>
                  <th className="py-3.5 px-6">Category</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6 text-right">Amount</th>
                  <th className="py-3.5 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {expenses.map((expense) => (
                  <tr key={expense._id || expense.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-slate-100 text-slate-600">
                          <Receipt className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-slate-800">
                          {expense.description}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6">
                      <CategoryBadge category={expense.category} />
                    </td>
                    <td className="py-3.5 px-6 text-slate-500 text-xs">
                      {formatDate(expense.date)}
                    </td>
                    <td className="py-3.5 px-6 text-right font-bold text-slate-800">
                      {formatCurrency(expense.amount, currency)}
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setEditingExpense(expense)}
                          className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                          title="Edit Expense"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingExpense(expense)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-100 bg-slate-50/50">
            <span className="text-xs text-slate-500 font-medium">
              Page {pagination.page} of {pagination.pages} ({pagination.total} transactions)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => fetchExpenses(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => fetchExpenses(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Expense Modal */}
      {editingExpense && (
        <ExpenseModal
          isOpen={true}
          onClose={() => setEditingExpense(null)}
          onSubmit={handleUpdateExpense}
          expenseToEdit={editingExpense}
          currency={currency}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingExpense && (
        <ConfirmModal
          isOpen={true}
          onClose={() => setDeletingExpense(null)}
          onConfirm={handleDeleteExpense}
          title="Delete Expense"
          message={`Are you sure you want to delete "${deletingExpense.description}" (${formatCurrency(deletingExpense.amount, currency)})? This cannot be undone.`}
          confirmLabel="Delete"
          danger={true}
        />
      )}
    </div>
  );
}
