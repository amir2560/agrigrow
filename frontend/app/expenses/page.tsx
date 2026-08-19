'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { EXPENSE_CATEGORIES, formatCurrency, formatDate } from '@/lib/utils';
import type { FarmExpense } from '@/types';
import { Plus, Loader2, X, BarChart3, TrendingDown, Calendar } from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  seeds: 'bg-green-500',
  fertilizer: 'bg-blue-500',
  pesticides: 'bg-red-500',
  labor: 'bg-amber-500',
  irrigation: 'bg-cyan-500',
  machinery: 'bg-purple-500',
  transport: 'bg-orange-500',
  other: 'bg-gray-500',
};

const CATEGORY_BG: Record<string, string> = {
  seeds: 'bg-green-50 text-green-700',
  fertilizer: 'bg-blue-50 text-blue-700',
  pesticides: 'bg-red-50 text-red-700',
  labor: 'bg-amber-50 text-amber-700',
  irrigation: 'bg-cyan-50 text-cyan-700',
  machinery: 'bg-purple-50 text-purple-700',
  transport: 'bg-orange-50 text-orange-700',
  other: 'bg-gray-50 text-gray-700',
};

export default function ExpensesPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [expenses, setExpenses] = useState<FarmExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [cropName, setCropName] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) loadExpenses();
  }, [user]);

  async function loadExpenses() {
    try {
      const data = await api.listExpenses();
      setExpenses(Array.isArray(data) ? data : (data as any)?.expenses || []);
    } catch {}
    setLoading(false);
  }

  const resetForm = () => {
    setCategory('');
    setAmount('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setCropName('');
    setNotes('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const newExpense = await api.createExpense({
        category,
        amount: parseFloat(amount),
        description,
        date,
        crop_name: cropName || undefined,
        notes: notes || undefined,
      });
      setExpenses([newExpense as FarmExpense, ...expenses]);
      resetForm();
      setShowForm(false);
    } catch (err: any) {
      setError(err.message || 'Failed to add expense');
    } finally {
      setSubmitting(false);
    }
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const categoryTotals: Record<string, number> = {};
  expenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });
  const maxCategoryTotal = Math.max(...Object.values(categoryTotals), 1);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="flex items-center justify-between mb-6">
          <h1 className="page-title flex items-center gap-3 mb-0">
            <BarChart3 className="w-7 h-7 text-primary-600" />
            Expense Tracker
          </h1>
          <button
            onClick={() => { setShowForm(!showForm); resetForm(); }}
            className="btn-primary flex items-center gap-2"
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Cancel' : 'Add Expense'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="stat-card">
            <p className="stat-label">Total Expenses</p>
            <p className="stat-value">{formatCurrency(totalExpenses)}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Total Entries</p>
            <p className="stat-value">{expenses.length}</p>
          </div>
          <div className="stat-card">
            <p className="stat-label">Average per Entry</p>
            <p className="stat-value">
              {expenses.length > 0 ? formatCurrency(Math.round(totalExpenses / expenses.length)) : formatCurrency(0)}
            </p>
          </div>
        </div>

        {showForm && (
          <div className="card p-6 mb-6">
            <h2 className="text-lg font-semibold text-dark mb-4">New Expense</h2>
            {error && (
              <div className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg mb-4">{error}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="label-text">Category *</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field" required>
                    <option value="">Select category</option>
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Amount (INR) *</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 5000"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Date *</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="input-field"
                    placeholder="e.g. Bought Urea fertilizer"
                  />
                </div>
                <div>
                  <label className="label-text">Crop Name</label>
                  <input
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    className="input-field"
                    placeholder="e.g. Wheat"
                  />
                </div>
                <div>
                  <label className="label-text">Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="input-field"
                    placeholder="Any additional notes"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {submitting ? 'Adding...' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        )}

        {Object.keys(categoryTotals).length > 0 && (
          <div className="card p-6 mb-6">
            <h3 className="font-semibold text-dark mb-4">Spending by Category</h3>
            <div className="space-y-3">
              {Object.entries(categoryTotals)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, total]) => {
                  const catInfo = EXPENSE_CATEGORIES.find((c) => c.value === cat);
                  const percentage = (total / totalExpenses) * 100;
                  const barWidth = (total / maxCategoryTotal) * 100;
                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-medium px-2 py-0.5 rounded-full ${CATEGORY_BG[cat] || 'bg-gray-50 text-gray-700'}`}>
                          {catInfo?.label || cat}
                        </span>
                        <span className="text-sm font-medium text-dark">
                          {formatCurrency(total)} <span className="text-gray-400">({percentage.toFixed(1)}%)</span>
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className={`${CATEGORY_COLORS[cat] || 'bg-gray-500'} h-2 rounded-full transition-all duration-500`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : expenses.length === 0 ? (
          <div className="card p-12 text-center">
            <TrendingDown className="w-12 h-12 text-primary-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-dark mb-1">No expenses recorded</h3>
            <p className="text-sm text-gray-500 mb-4">Start tracking your farming expenses.</p>
            <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 mx-auto">
              <Plus className="w-4 h-4" /> Add First Expense
            </button>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Description</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Crop</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {expense.date ? formatDate(expense.date) : '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_BG[expense.category] || 'bg-gray-50 text-gray-700'}`}>
                          {EXPENSE_CATEGORIES.find((c) => c.value === expense.category)?.label || expense.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 max-w-[200px] truncate">{expense.description || '-'}</td>
                      <td className="px-4 py-3 text-gray-600">{expense.crop_name || '-'}</td>
                      <td className="px-4 py-3 text-right font-semibold text-dark whitespace-nowrap">{formatCurrency(expense.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
