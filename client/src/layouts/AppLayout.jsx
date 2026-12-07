import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import ExpenseModal from '../components/ExpenseModal';
import { expenseService } from '../services/expenseService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addExpenseModalOpen, setAddExpenseModalOpen] = useState(false);
  const { addToast } = useToast();
  const { user } = useAuth();

  const handleCreateExpense = async (expenseData) => {
    await expenseService.createExpense(expenseData);
    addToast('Expense added successfully!', 'success');
    // Dispatch a custom event so active pages can re-fetch immediately
    window.dispatchEvent(new CustomEvent('smartspend_expense_updated'));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Navbar */}
        <Navbar
          onOpenAddModal={() => setAddExpenseModalOpen(true)}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Page View Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet context={{ openAddExpenseModal: () => setAddExpenseModalOpen(true) }} />
        </main>
      </div>

      {/* Global Add Expense Modal */}
      <ExpenseModal
        isOpen={addExpenseModalOpen}
        onClose={() => setAddExpenseModalOpen(false)}
        onSubmit={handleCreateExpense}
        currency={user?.currency || 'USD'}
      />
    </div>
  );
}
