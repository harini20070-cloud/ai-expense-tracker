import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  PieChart,
  Bot,
  Zap,
  CheckCircle2,
  Wallet
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-hidden selection:bg-brand-500 selection:text-white">
      {/* Background Glowing Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-gradient-to-tr from-brand-600/20 via-ai-600/25 to-teal-500/10 blur-[130px] rounded-full pointer-events-none" />

      {/* Navigation */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-brand-500 to-emerald-400 rounded-xl text-slate-950 shadow-lg shadow-brand-500/20">
            <Sparkles className="w-5 h-5 font-bold" />
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
            SmartSpend AI
          </span>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-brand-400 hover:bg-brand-300 rounded-xl transition-all shadow-md hover:shadow-brand-400/25"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-gradient-to-r from-brand-400 to-emerald-300 hover:from-brand-300 hover:to-emerald-200 rounded-xl transition-all shadow-md shadow-brand-500/20 hover:scale-[1.02] active:scale-95"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-medium text-brand-300 mb-6 backdrop-blur-md shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          Next-Gen AI Expense Intelligence & Budgeting
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] text-white">
          Master Your Money with <br />
          <span className="bg-gradient-to-r from-brand-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
            AI-Powered Precision
          </span>
        </h1>

        <p className="max-w-2xl mx-auto mt-6 text-base sm:text-lg text-slate-400 leading-relaxed">
          SmartSpend AI combines seamless expense tracking, proactive monthly budget guardrails, and deep LLM financial analysis to uncover spending habits and help you save effortlessly.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
          <Link
            to={user ? "/dashboard" : "/register"}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 text-base font-bold text-slate-950 bg-gradient-to-r from-brand-400 to-emerald-400 hover:from-brand-300 hover:to-emerald-300 rounded-xl transition-all shadow-xl shadow-brand-500/25 hover:scale-105 active:scale-95"
          >
            Start Tracking Free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto px-7 py-3.5 text-base font-semibold text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 rounded-xl transition-all"
          >
            Live Demo Access
          </Link>
        </div>

        {/* Value Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-12 text-xs font-medium text-slate-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-400" />
            100% Private & User-Isolated
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-400" />
            Real-time Analytics & Charts
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-brand-400" />
            AI Assistant with Gemini LLM
          </div>
        </div>

        {/* App Mockup Preview Card */}
        <div className="relative mt-14 max-w-4xl mx-auto rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 sm:p-6 backdrop-blur-xl shadow-2xl shadow-brand-950/40">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            </div>
            <span className="font-mono text-slate-500">smartspend.ai/dashboard</span>
            <div className="w-12" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 text-left">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <p className="text-xs text-slate-400">Monthly Spending</p>
              <h4 className="text-xl font-bold text-white mt-1">$1,024.50</h4>
              <p className="text-[11px] text-emerald-400 mt-1 font-medium">Within $1,400.00 budget</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <p className="text-xs text-slate-400">Top Category</p>
              <h4 className="text-xl font-bold text-white mt-1">Food & Dining</h4>
              <p className="text-[11px] text-brand-400 mt-1 font-medium">32.4% of total expenses</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <p className="text-xs text-slate-400">AI Recommendation</p>
              <h4 className="text-xl font-bold text-white mt-1 font-mono text-ai-300">Save ~$120/mo</h4>
              <p className="text-[11px] text-slate-400 mt-1 font-medium">Identified 3 discretionary spikes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t border-slate-900">
        <div className="text-center max-w-xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-brand-400">Features</h2>
          <h3 className="text-3xl sm:text-4xl font-black text-white mt-2">
            Everything You Need for Financial Clarity
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="p-3 w-fit rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 mb-4">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Full Expense Lifecycle</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Log, categorize, edit, filter, and search transactions with ease. Automatic categorization across Food, Travel, Bills, Shopping, and more.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="p-3 w-fit rounded-xl bg-ai-500/10 text-ai-400 border border-ai-500/20 mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">AI Spending Analysis</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Powered by advanced LLMs to identify unusual spending spikes, detect impulsive expenditures, and provide personalized budgeting habits.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="p-3 w-fit rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-4">
              <Bot className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Interactive AI Assistant</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Ask your personal AI assistant questions like "Where am I spending the most?" or "How can I reduce expenses?" with real-time data answers.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="p-3 w-fit rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
              <Wallet className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Smart Budget Limits</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Configure monthly budget goals. Get visual status notifications for normal spending, approaching threshold (80%), and budget exceeded.
            </p>
          </div>

          {/* Card 5 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="p-3 w-fit rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-4">
              <PieChart className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Visual Analytics & Reports</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Interactive Recharts donut charts, area trends, month-over-month comparisons, and average daily spending metrics.
            </p>
          </div>

          {/* Card 6 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
            <div className="p-3 w-fit rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Security & Data Isolation</h4>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              JWT authentication and bcrypt encryption ensure your financial data is strictly private and accessible only to your authenticated account.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-6 py-10 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-400" />
          <span className="font-bold text-slate-400">SmartSpend AI</span>
          <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
        </div>
        <p className="text-slate-600">
          Built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB.
        </p>
      </footer>
    </div>
  );
}
