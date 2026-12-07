import React, { useState, useEffect } from 'react';
import { X, DollarSign, Calendar, Tag, FileText, Loader2 } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../utils/categories';
import CategoryBadge from './CategoryBadge';

export default function ExpenseModal({
  isOpen,
  onClose,
  onSubmit,
  expenseToEdit = null,
  currency = 'USD'
}) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (expenseToEdit) {
      setAmount(expenseToEdit.amount.toString());
      setCategory(expenseToEdit.category || 'Food');
      setDescription(expenseToEdit.description || '');
      const d = expenseToEdit.date ? new Date(expenseToEdit.date).toISOString().split('T')[0] : '';
      setDate(d || new Date().toISOString().split('T')[0]);
    } else {
      setAmount('');
      setCategory('Food');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
    }
    setErrors({});
  }, [expenseToEdit, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0';
    }
    if (!description.trim()) {
      newErrors.description = 'Please enter a short description';
    } else if (description.trim().length > 150) {
      newErrors.description = 'Description cannot exceed 150 characters';
    }
    if (!category) {
      newErrors.category = 'Please select a category';
    }
    if (!date) {
      newErrors.date = 'Please select a date';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        amount: parseFloat(amount),
        category,
        description: description.trim(),
        date: new Date(date).toISOString()
      });
      onClose();
    } catch (err) {
      setErrors({ form: err.response?.data?.message || err.message || 'Failed to save expense' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all duration-200 scale-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              {expenseToEdit ? 'Edit Expense' : 'Add New Expense'}
            </h3>
            <p className="text-xs text-slate-500">
              {expenseToEdit ? 'Update transaction details' : 'Log a new payment or purchase'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errors.form && (
            <div className="p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {errors.form}
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Amount ({currency}) *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <DollarSign className="w-5 h-5" />
              </div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 text-slate-800 bg-white border rounded-xl focus:outline-none focus:ring-2 transition-all text-base font-semibold ${
                  errors.amount
                    ? 'border-rose-300 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/20'
                }`}
                autoFocus
              />
            </div>
            {errors.amount && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Category *
            </label>
            <div className="grid grid-cols-4 gap-2">
              {EXPENSE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                    category === cat
                      ? 'border-brand-500 bg-brand-50/80 text-brand-700 shadow-sm ring-1 ring-brand-500'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/80 text-slate-600'
                  }`}
                >
                  <CategoryBadge category={cat} size="sm" />
                </button>
              ))}
            </div>
            {errors.category && <p className="text-xs text-rose-500 mt-1">{errors.category}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Description *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <FileText className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="e.g., Trader Joe's Groceries, Lyft ride"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={150}
                className={`w-full pl-10 pr-4 py-2.5 text-slate-800 bg-white border rounded-xl focus:outline-none focus:ring-2 transition-all text-sm ${
                  errors.description
                    ? 'border-rose-300 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/20'
                }`}
              />
            </div>
            <div className="flex justify-between items-center mt-1">
              {errors.description ? (
                <p className="text-xs text-rose-500 font-medium">{errors.description}</p>
              ) : (
                <span />
              )}
              <span className="text-[11px] text-slate-400">{description.length}/150</span>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Date *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Calendar className="w-4 h-4" />
              </div>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 text-slate-800 bg-white border rounded-xl focus:outline-none focus:ring-2 transition-all text-sm ${
                  errors.date
                    ? 'border-rose-300 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/20'
                }`}
              />
            </div>
            {errors.date && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.date}</p>}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {expenseToEdit ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
