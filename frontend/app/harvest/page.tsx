'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { formatCurrency, getCurrentSeason } from '@/lib/utils';
import type { HarvestRecord } from '@/types';
import { Plus, Loader2, X, Wheat, TrendingUp, TrendingDown, DollarSign, Leaf } from 'lucide-react';

export default function HarvestPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [harvests, setHarvests] = useState<HarvestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [cropName, setCropName] = useState('');
  const [area, setArea] = useState('');
  const [yieldAmount, setYieldAmount] = useState('');
  const [yieldUnit, setYieldUnit] = useState('kg');
  const [sellingPrice, setSellingPrice] = useState('');
  const [revenue, setRevenue] = useState('');
  const [expenses, setExpenses] = useState('');
  const [profit, setProfit] = useState('');
  const [season, setSeason] = useState('');
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) loadHarvests();
  }, [user]);

  useEffect(() => {
    const rev = parseFloat(revenue) || 0;
    const exp = parseFloat(expenses) || 0;
    if (rev > 0 || exp > 0) {
      setProfit((rev - exp).toString());
    }
  }, [revenue, expenses]);

  async function loadHarvests() {
    try {
      const data = await api.listHarvests();
      setHarvests(Array.isArray(data) ? data : (data as any)?.harvests || []);
    } catch {}
    setLoading(false);
  }

  const resetForm = () => {
    setCropName('');
    setArea('');
    setYieldAmount('');
    setYieldUnit('kg');
    setSellingPrice('');
    setRevenue('');
    setExpenses('');
    setProfit('');
    setSeason('');
    setYear(new Date().getFullYear().toString());
    setNotes('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const newHarvest = await api.createHarvest({
        crop_name: cropName,
        area: area ? parseFloat(area) : undefined,
        area_unit: 'acres',
        yield_amount: yieldAmount ? parseFloat(yieldAmount) : undefined,
        yield_unit: yieldUnit,
        selling_price: sellingPrice ? parseFloat(sellingPrice) : undefined,
        price_unit: yieldUnit,
        revenue: revenue ? parseFloat(revenue) : undefined,
        expenses: expenses ? parseFloat(expenses) : undefined,
        profit: profit ? parseFloat(profit) : undefined,
        season: season || undefined,
        year: year ? parseInt(year) : undefined,
        notes: notes || undefined,
      });
      setHarvests([newHarvest as HarvestRecord, ...harvests]);
      resetForm();
      setShowForm(false);
    } catch (err: any) {
      setError(err.message || 'Failed to add harvest record');
    } finally {
      setSubmitting(false);
    }
  };

  const totalRevenue = harvests.reduce((sum, h) => sum + (h.revenue || 0), 0);
  const totalExpenses = harvests.reduce((sum, h) => sum + (h.expenses || 0), 0);
  const totalProfit = harvests.reduce((sum, h) => sum + (h.profit || 0), 0);
  const totalArea = harvests.reduce((sum, h) => sum + (h.area || 0), 0);
  const yieldPerAcre = totalArea > 0
    ? harvests.reduce((sum, h) => sum + (h.yield_amount || 0), 0) / totalArea
    : 0;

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
            <Wheat className="w-7 h-7 text-primary-600" />
            Harvest Tracker
          </h1>
          <button
            onClick={() => { setShowForm(!showForm); resetForm(); }}
            className="btn-primary flex items-center gap-2"
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Cancel' : 'Add Harvest'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Total Revenue</p>
                <p className="stat-value">{formatCurrency(totalRevenue)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-400" />
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Total Expenses</p>
                <p className="stat-value">{formatCurrency(totalExpenses)}</p>
              </div>
              <TrendingDown className="w-8 h-8 text-red-400" />
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Total Profit</p>
                <p className="stat-value">{formatCurrency(totalProfit)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-primary-400" />
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Yield per Acre</p>
                <p className="stat-value text-lg mt-0">{yieldPerAcre.toFixed(0)} kg</p>
              </div>
              <Leaf className="w-8 h-8 text-amber-400" />
            </div>
          </div>
        </div>

        {showForm && (
          <div className="card p-6 mb-6">
            <h2 className="text-lg font-semibold text-dark mb-4">New Harvest Record</h2>
            {error && (
              <div className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg mb-4">{error}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="label-text">Crop Name *</label>
                  <input
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    className="input-field"
                    placeholder="e.g. Wheat"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Area (acres)</label>
                  <input
                    type="number"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 2.5"
                    min="0.1"
                    step="0.1"
                  />
                </div>
                <div>
                  <label className="label-text">Yield Amount</label>
                  <input
                    type="number"
                    value={yieldAmount}
                    onChange={(e) => setYieldAmount(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 5000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="label-text">Yield Unit</label>
                  <select value={yieldUnit} onChange={(e) => setYieldUnit(e.target.value)} className="input-field">
                    <option value="kg">Kilograms (kg)</option>
                    <option value="quintal">Quintals</option>
                    <option value="ton">Tonnes</option>
                    <option value="bags">Bags</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Selling Price (per unit)</label>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 25"
                    min="0"
                  />
                </div>
                <div>
                  <label className="label-text">Revenue (INR)</label>
                  <input
                    type="number"
                    value={revenue}
                    onChange={(e) => setRevenue(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 125000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="label-text">Expenses (INR)</label>
                  <input
                    type="number"
                    value={expenses}
                    onChange={(e) => setExpenses(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 60000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="label-text">Profit (INR)</label>
                  <input
                    type="number"
                    value={profit}
                    onChange={(e) => setProfit(e.target.value)}
                    className="input-field bg-gray-50"
                    readOnly
                  />
                </div>
                <div>
                  <label className="label-text">Season</label>
                  <select value={season} onChange={(e) => setSeason(e.target.value)} className="input-field">
                    <option value="">Select season</option>
                    <option value="Kharif">Kharif</option>
                    <option value="Rabi">Rabi</option>
                    <option value="Zaid">Zaid</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Year</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="input-field"
                    min="2000"
                    max="2100"
                  />
                </div>
                <div className="sm:col-span-2">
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
                  {submitting ? 'Saving...' : 'Save Harvest'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : harvests.length === 0 ? (
          <div className="card p-12 text-center">
            <Wheat className="w-12 h-12 text-primary-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-dark mb-1">No harvest records yet</h3>
            <p className="text-sm text-gray-500 mb-4">Start tracking your harvests and profits.</p>
            <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 mx-auto">
              <Plus className="w-4 h-4" /> Add First Harvest
            </button>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Crop</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Area</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Yield</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">Season</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Revenue</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Expenses</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {harvests.map((h) => (
                    <tr key={h.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-dark">{h.crop_name}</td>
                      <td className="px-4 py-3 text-gray-600">{h.area ? `${h.area} ${h.area_unit}` : '-'}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {h.yield_amount ? `${h.yield_amount} ${h.yield_unit}` : '-'}
                      </td>
                      <td className="px-4 py-3">
                        {h.season && (
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            h.season === 'Kharif' ? 'bg-orange-100 text-orange-700' :
                            h.season === 'Rabi' ? 'bg-blue-100 text-blue-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {h.season} {h.year || ''}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">{h.revenue ? formatCurrency(h.revenue) : '-'}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{h.expenses ? formatCurrency(h.expenses) : '-'}</td>
                      <td className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${(h.profit || 0) >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                        {h.profit != null ? formatCurrency(h.profit) : '-'}
                      </td>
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
