import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { aiService } from '../services/aiService';
import { formatCurrency } from '../utils/formatters';
import {
  Sparkles,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Loader2
} from 'lucide-react';

export default function AiInsightsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalysis = useCallback(async () => {
    setLoading(true);
    try {
      const res = await aiService.getSpendingAnalysis(month, year);
      if (res.success) {
        setAnalysis(res.data);
      }
    } catch (err) {
      addToast(err.message || 'Failed to generate AI insights', 'error');
    } finally {
      setLoading(false);
    }
  }, [month, year, addToast]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  const currency = user?.currency || 'USD';
  const {
    financialHealthScore = 75,
    summary = 'Analysis of your transactions shows steady financial management.',
    recommendations = [],
    highSpendingCategories = [],
    savingsPotential = 0
  } = analysis || {};

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
              AI Financial Insights
            </h2>
            <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ai-700 bg-ai-50 border border-ai-200 rounded-md">
              Smart Engine
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Automated deep analysis of your spending habits and potential savings.
          </p>
        </div>

        <button
          onClick={fetchAnalysis}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-600' : 'text-slate-500'}`} />
          Re-Analyze
        </button>
      </div>

      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200/80 flex flex-col items-center justify-center">
          <Loader2 className="w-9 h-9 text-brand-600 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-700">Evaluating transaction history...</p>
          <p className="text-xs text-slate-400 mt-1">Calculating health metrics and budget optimizations</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Health Score Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-6 sm:p-8 rounded-3xl text-white flex flex-col justify-between shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-brand-500/10 blur-3xl rounded-full" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Financial Health Score</span>
                <ShieldCheck className="w-5 h-5 text-brand-400" />
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-6xl font-black tracking-tight text-white">{financialHealthScore}</span>
                <span className="text-slate-400 text-lg font-bold">/100</span>
              </div>

              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 to-emerald-400 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(100, financialHealthScore)}%` }}
                />
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {financialHealthScore >= 80
                  ? 'Excellent financial balance! You are spending well within expected bounds.'
                  : financialHealthScore >= 60
                  ? 'Good standing, with a few high-velocity outflow areas that can be optimized.'
                  : 'Action needed! Your spending is nearing or outpacing target limits.'}
              </p>
            </div>

            {savingsPotential > 0 && (
              <div className="mt-6 pt-6 border-t border-slate-800">
                <span className="text-[11px] uppercase tracking-wider text-brand-400 font-bold">Identified Monthly Savings</span>
                <p className="text-2xl font-black text-white mt-0.5">
                  {formatCurrency(savingsPotential, currency)}
                </p>
              </div>
            )}
          </div>

          {/* AI Executive Summary */}
          <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-brand-600 font-bold text-sm">
                <Sparkles className="w-4 h-4" />
                <span>Executive AI Summary</span>
              </div>
              <h3 className="text-xl font-bold text-slate-800">
                Monthly Spending Diagnostics
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {summary}
              </p>
            </div>

            {/* High Spending Alerts */}
            {highSpendingCategories && highSpendingCategories.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  Primary Spending Concentrations
                </span>
                <div className="flex flex-wrap gap-2">
                  {highSpendingCategories.map((cat, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold"
                    >
                      {cat.category ? `${cat.category}: ${formatCurrency(cat.amount, currency)} (${cat.percentage}%)` : cat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* AI Recommendations List */}
          <div className="lg:col-span-3 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-800">Smart Financial Action Plan</h4>
                <p className="text-xs text-slate-400">Tailored strategies to boost your monthly savings</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {recommendations && recommendations.length > 0 ? (
                recommendations.map((rec, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100/80 flex items-start gap-3">
                    <div className="p-1 rounded-lg bg-white shadow-xs text-brand-600 mt-0.5">
                      <Zap className="w-4 h-4" />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {typeof rec === 'string' ? rec : rec.text || rec.tip || JSON.stringify(rec)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-2">Add more transactions to generate tailored recommendations.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
