import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { reportService } from '../services/reportService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { CATEGORY_CONFIG } from '../utils/categories';
import CategoryBadge from '../components/CategoryBadge';
import {
  BarChart3,
  Calendar,
  Download,
  Loader2,
  TrendingDown,
  PieChart as PieIcon,
  Receipt
} from 'lucide-react';
import {
  BarChart,
  Bar,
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

export default function ReportsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportService.getReports(month, year);
      if (res.success) {
        setReportData(res.data);
      }
    } catch (err) {
      addToast(err.message || 'Failed to generate financial reports', 'error');
    } finally {
      setLoading(false);
    }
  }, [month, year, addToast]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const currency = user?.currency || 'USD';
  const {
    totalSpent = 0,
    totalTransactions = 0,
    averagePerDay = 0,
    categoryBreakdown = [],
    dailyExpenses = []
  } = reportData || {};

  const handleExportCSV = () => {
    if (!categoryBreakdown || categoryBreakdown.length === 0) {
      addToast('No data available to export', 'info');
      return;
    }
    const headers = ['Category', 'Total Amount', 'Percentage'];
    const rows = categoryBreakdown.map((c) => [c.category, c.amount, `${c.percentage}%`]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `smartspend_report_${year}_${month}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Report downloaded as CSV!', 'success');
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const pieData = categoryBreakdown.map((c) => ({
    name: c.category,
    value: c.amount,
    color: CATEGORY_CONFIG[c.category]?.chartColor || '#64748b'
  }));

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Financial Reports
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Comprehensive breakdown of monthly expenses and category distributions.
          </p>
        </div>

        <div className="flex items-center gap-3">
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
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Download CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200/80 flex flex-col items-center justify-center">
          <Loader2 className="w-9 h-9 text-brand-600 animate-spin mb-3" />
          <p className="text-sm font-medium text-slate-500">Compiling monthly report data...</p>
        </div>
      ) : (
        <>
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Spent</span>
              <p className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
                {formatCurrency(totalSpent, currency)}
              </p>
              <p className="text-xs text-slate-400 mt-1">{months[month - 1]} {year}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Transactions Count</span>
              <p className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
                {totalTransactions}
              </p>
              <p className="text-xs text-slate-400 mt-1">Logged records this month</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Daily Average Outflow</span>
              <p className="text-2xl sm:text-3xl font-black text-slate-800 mt-1">
                {formatCurrency(averagePerDay || (totalSpent / 30), currency)}
              </p>
              <p className="text-xs text-slate-400 mt-1">Per day burn rate</p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Pie Chart */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-slate-500" />
                Category Allocation
              </h4>
              {pieData.length === 0 ? (
                <p className="text-xs text-slate-400 py-12 text-center">No expense categories to chart.</p>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Category Breakdown Table */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-slate-500" />
                Spending Breakdown
              </h4>

              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.category} className="py-2.5 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <CategoryBadge category={cat.category} />
                      <span className="text-xs font-semibold text-slate-400">{cat.percentage}%</span>
                    </div>
                    <span className="font-bold text-slate-800">
                      {formatCurrency(cat.amount, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
