'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { INDIAN_STATES } from '@/lib/utils';
import type { Crop } from '@/types';
import { TrendingUp, Info, ExternalLink, BarChart3, Sprout, AlertCircle } from 'lucide-react';

export default function MarketPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [loadingCrops, setLoadingCrops] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    loadCrops();
  }, []);

  async function loadCrops() {
    try {
      const data = await api.listCrops();
      const cropList = Array.isArray(data) ? data : (data as any)?.crops || [];
      setCrops(cropList);
    } catch {}
    setLoadingCrops(false);
  }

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
        <h1 className="page-title flex items-center gap-3">
          <TrendingUp className="w-7 h-7 text-primary-600" />
          Market Information
        </h1>
        <p className="text-gray-500 text-sm mb-6">View market prices, demand trends, and trading information for crops.</p>

        <div className="card p-6 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Select Crop</label>
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="input-field"
              >
                <option value="">Choose a crop</option>
                {loadingCrops ? (
                  <option disabled>Loading...</option>
                ) : (
                  crops.map((crop) => (
                    <option key={crop.id} value={crop.name}>{crop.name}</option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="label-text">Select State</label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="input-field"
              >
                <option value="">All India</option>
                {INDIAN_STATES.map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="card p-8 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-dark">Market Data Currently Unavailable</h2>
              <p className="text-sm text-gray-500">Live market prices require a real-time data source.</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            AgriGrow integrates with government mandi price databases and agricultural commodity exchanges.
            Live market data requires connection to APIs such as:
          </p>
          <ul className="space-y-2 mb-4">
            <li className="flex items-center gap-2 text-sm text-gray-600">
              <ExternalLink className="w-4 h-4 text-primary-500" />
              <span>Agmarknet (agmarknet.gov.in) - Daily mandi prices</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-gray-600">
              <ExternalLink className="w-4 h-4 text-primary-500" />
              <span>NCDEX / MCX commodity exchanges</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-gray-600">
              <ExternalLink className="w-4 h-4 text-primary-500" />
              <span>State Agricultural Marketing Boards</span>
            </li>
          </ul>
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
            <p className="text-sm text-primary-700">
              <strong>Note:</strong> To enable live market data, connect the backend to the Agmarknet API or similar data provider.
              This feature is planned for a future release.
            </p>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
          <Info className="w-5 h-5 text-primary-500" />
          Understanding Crop Markets
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div className="card p-5">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
              <BarChart3 className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="font-semibold text-dark mb-2">Mandi Prices</h3>
            <p className="text-sm text-gray-600">
              Agricultural produce markets (mandis) are where farmers sell their produce. Prices vary by location,
              quality, and demand. Check your nearest APMC mandi for current rates.
            </p>
          </div>
          <div className="card p-5">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-semibold text-dark mb-2">Price Trends</h3>
            <p className="text-sm text-gray-600">
              Crop prices fluctuate based on season, supply, demand, and weather. Kharif crops are typically
              harvested in Oct-Dec, while Rabi crops are harvested in Mar-Apr, affecting market supply.
            </p>
          </div>
          <div className="card p-5">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center mb-3">
              <Sprout className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="font-semibold text-dark mb-2">MSP (Minimum Support Price)</h3>
            <p className="text-sm text-gray-600">
              The Government of India announces MSP for 23 major crops. This is the minimum price farmers receive.
              It ensures a fair return and protects against market crashes.
            </p>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-dark mb-4">MSP for Major Crops (2025-26 Kharif Season)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Crop</th>
                  <th className="text-right px-4 py-2 font-medium text-gray-600">MSP (INR/quintal)</th>
                  <th className="text-right px-4 py-2 font-medium text-gray-600">MSP (INR/kg)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { crop: 'Paddy (Common)', msp: 2320 },
                  { crop: 'Wheat', msp: 2425 },
                  { crop: 'Maize', msp: 2090 },
                  { crop: 'Cotton (Medium Staple)', msp: 7121 },
                  { crop: 'Soybean', msp: 4892 },
                  { crop: 'Groundnut', msp: 6783 },
                  { crop: 'Sugarcane (Fair)', msp: 3150 },
                  { crop: 'Chickpea', msp: 5440 },
                  { crop: 'Mustard', msp: 5700 },
                  { crop: 'Lentil (Masur)', msp: 6500 },
                ].map((item) => (
                  <tr key={item.crop} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-dark">{item.crop}</td>
                    <td className="px-4 py-2.5 text-right text-gray-600">₹{item.msp.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-2.5 text-right text-gray-600">₹{(item.msp / 100).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-3">*MSP figures are indicative and may vary. Check official government sources for exact rates.</p>
        </div>
      </div>
    </div>
  );
}
