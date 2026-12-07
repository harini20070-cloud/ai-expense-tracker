import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Sparkles, Mail, Lock, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await login(email, password);
      addToast('Welcome back!', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  // Quick helper to fill demo account
  const handleQuickDemo = async () => {
    setEmail('demo@smartspend.ai');
    setPassword('smartspend123');
    setLoading(true);
    setError('');
    try {
      await login('demo@smartspend.ai', 'smartspend123');
      addToast('Logged in as Demo User!', 'success');
      navigate('/dashboard');
    } catch (err) {
      // If demo user doesn't exist yet, try to register it on the fly!
      try {
        const { authService } = await import('../services/authService');
        await authService.register({
          name: 'Alex Rivera',
          email: 'demo@smartspend.ai',
          password: 'smartspend123',
          currency: 'USD'
        });
        await login('demo@smartspend.ai', 'smartspend123');
        // Seed demo data
        const { seedService } = await import('../services/seedService');
        await seedService.seedDemoData();
        addToast('Created & seeded Demo account!', 'success');
        navigate('/dashboard');
      } catch (regErr) {
        setError(regErr.message || 'Could not auto-create demo account');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-4">
          <div className="p-2 bg-gradient-to-tr from-brand-500 to-emerald-400 rounded-xl text-slate-950 shadow-md">
            <Sparkles className="w-5 h-5 font-bold" />
          </div>
          <span className="font-black text-2xl tracking-tight text-white">SmartSpend AI</span>
        </Link>
        <h2 className="text-2xl font-bold tracking-tight text-white">Sign in to your account</h2>
        <p className="text-xs text-slate-400 mt-1">
          Or{' '}
          <Link to="/register" className="font-semibold text-brand-400 hover:text-brand-300">
            create a new account for free
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-slate-900/80 backdrop-blur-xl py-8 px-6 sm:px-10 rounded-2xl border border-slate-800 shadow-2xl">
          {error && (
            <div className="p-3 mb-5 text-xs font-medium text-rose-300 bg-rose-950/60 border border-rose-800/80 rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-white bg-slate-950/60 border border-slate-800 rounded-xl focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20 focus:outline-none transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-white bg-slate-950/60 border border-slate-800 rounded-xl focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20 focus:outline-none transition-all placeholder:text-slate-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 mt-6 py-2.5 px-4 text-sm font-bold text-slate-950 bg-brand-400 hover:bg-brand-300 active:scale-[0.99] rounded-xl shadow-lg shadow-brand-500/20 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Option */}
          <div className="mt-6 pt-6 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-400 mb-3">Testing the application?</p>
            <button
              type="button"
              onClick={handleQuickDemo}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-400" />
              One-Click Demo Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
