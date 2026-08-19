'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { formatCurrency } from '@/lib/utils';
import { Tractor, Leaf, Droplets, Calendar, ArrowRight, Sprout, TrendingUp, RotateCcw } from 'lucide-react';

interface FarmPlan {
  farmSize: number;
  unit: string;
  waterAvailability: string;
  budget: number;
  season: string;
  kharif: CropPlan[];
  rabi: CropPlan[];
  tips: string[];
}

interface CropPlan {
  name: string;
  areaShare: number;
  estimatedCost: number;
  expectedRevenue: number;
  waterNeed: string;
  duration: string;
  reason: string;
}

const CROP_DATABASE: Record<string, { seasons: string[]; waterNeed: string; costPerAcre: number; revenuePerAcre: number; duration: string; waterLevel: string[] }> = {
  'Rice': { seasons: ['Kharif'], waterNeed: 'High', costPerAcre: 25000, revenuePerAcre: 45000, duration: '120-150 days', waterLevel: ['Excellent', 'Good'] },
  'Maize': { seasons: ['Kharif', 'Zaid'], waterNeed: 'Medium', costPerAcre: 15000, revenuePerAcre: 35000, duration: '80-110 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Cotton': { seasons: ['Kharif'], waterNeed: 'Medium', costPerAcre: 30000, revenuePerAcre: 55000, duration: '150-180 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Sugarcane': { seasons: ['Kharif'], waterNeed: 'High', costPerAcre: 40000, revenuePerAcre: 80000, duration: '12-18 months', waterLevel: ['Excellent', 'Good'] },
  'Soybean': { seasons: ['Kharif'], waterNeed: 'Medium', costPerAcre: 12000, revenuePerAcre: 30000, duration: '90-120 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Groundnut': { seasons: ['Kharif'], waterNeed: 'Low', costPerAcre: 10000, revenuePerAcre: 28000, duration: '100-130 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low', 'Rainfed'] },
  'Pigeon Pea': { seasons: ['Kharif'], waterNeed: 'Low', costPerAcre: 8000, revenuePerAcre: 25000, duration: '150-180 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low', 'Rainfed'] },
  'Chickpea': { seasons: ['Rabi'], waterNeed: 'Low', costPerAcre: 9000, revenuePerAcre: 28000, duration: '90-120 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low', 'Rainfed'] },
  'Wheat': { seasons: ['Rabi'], waterNeed: 'Medium', costPerAcre: 14000, revenuePerAcre: 32000, duration: '120-150 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Mustard': { seasons: ['Rabi'], waterNeed: 'Low', costPerAcre: 7000, revenuePerAcre: 22000, duration: '110-140 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low', 'Rainfed'] },
  'Barley': { seasons: ['Rabi'], waterNeed: 'Low', costPerAcre: 8000, revenuePerAcre: 20000, duration: '120-150 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low', 'Rainfed'] },
  'Lentil': { seasons: ['Rabi'], waterNeed: 'Low', costPerAcre: 6000, revenuePerAcre: 22000, duration: '100-130 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low', 'Rainfed'] },
  'Watermelon': { seasons: ['Zaid'], waterNeed: 'Medium', costPerAcre: 12000, revenuePerAcre: 35000, duration: '80-100 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Muskmelon': { seasons: ['Zaid'], waterNeed: 'Medium', costPerAcre: 11000, revenuePerAcre: 30000, duration: '75-90 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Moong': { seasons: ['Zaid'], waterNeed: 'Low', costPerAcre: 7000, revenuePerAcre: 24000, duration: '60-90 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low', 'Rainfed'] },
  'Urad': { seasons: ['Zaid'], waterNeed: 'Low', costPerAcre: 7000, revenuePerAcre: 23000, duration: '65-90 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low', 'Rainfed'] },
  'Onion': { seasons: ['Rabi', 'Kharif'], waterNeed: 'Medium', costPerAcre: 18000, revenuePerAcre: 45000, duration: '100-130 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Tomato': { seasons: ['Rabi', 'Kharif'], waterNeed: 'Medium', costPerAcre: 20000, revenuePerAcre: 60000, duration: '90-120 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Potato': { seasons: ['Rabi'], waterNeed: 'Medium', costPerAcre: 22000, revenuePerAcre: 55000, duration: '70-90 days', waterLevel: ['Excellent', 'Good', 'Medium'] },
  'Sunflower': { seasons: ['Kharif', 'Rabi'], waterNeed: 'Low', costPerAcre: 8000, revenuePerAcre: 25000, duration: '80-120 days', waterLevel: ['Excellent', 'Good', 'Medium', 'Low'] },
};

function generatePlan(farmSize: number, unit: string, water: string, budget: number, season: string): FarmPlan {
  const sizeInAcres = unit === 'hectares' ? farmSize * 2.47105 : farmSize;

  const availableCrops = Object.entries(CROP_DATABASE).filter(
    ([, info]) => info.waterLevel.includes(water) && info.seasons.includes(season === 'Zaid' ? 'Kharif' : season)
  );

  const kharifCrops = Object.entries(CROP_DATABASE)
    .filter(([, info]) => info.seasons.includes('Kharif') && info.waterLevel.includes(water))
    .sort((a, b) => (b[1].revenuePerAcre - b[1].costPerAcre) - (a[1].revenuePerAcre - a[1].costPerAcre));

  const rabiCrops = Object.entries(CROP_DATABASE)
    .filter(([, info]) => info.seasons.includes('Rabi') && info.waterLevel.includes(water))
    .sort((a, b) => (b[1].revenuePerAcre - b[1].costPerAcre) - (a[1].revenuePerAcre - a[1].costPerAcre));

  const selectCrops = (crops: typeof kharifCrops, targetShare: number): CropPlan[] => {
    const selected: CropPlan[] = [];
    let remaining = targetShare;
    let budgetLeft = budget * targetShare;

    for (const [name, info] of crops) {
      if (remaining <= 0 || budgetLeft <= 0) break;
      const share = Math.min(remaining, info.costPerAcre <= budgetLeft ? (budgetLeft / info.costPerAcre) * 0.8 : remaining * 0.5, remaining);
      const acres = Math.max(0.5, Math.round(share * 10) / 10);
      if (acres > remaining) continue;
      const cost = Math.round(acres * info.costPerAcre);
      if (cost > budgetLeft) continue;

      selected.push({
        name,
        areaShare: acres,
        estimatedCost: cost,
        expectedRevenue: Math.round(acres * info.revenuePerAcre),
        waterNeed: info.waterNeed,
        duration: info.duration,
        reason: `${name} is suitable for ${water.toLowerCase()} water conditions with good returns.`,
      });
      remaining -= acres;
      budgetLeft -= cost;
    }
    return selected;
  };

  const kharifShare = season === 'Rabi' ? 0.5 : 1;
  const rabiShare = season === 'Rabi' ? 1 : 0.5;

  const kharifPlan = selectCrops(kharifCrops, sizeInAcres * kharifShare);
  const rabiPlan = selectCrops(rabiCrops, sizeInAcres * rabiShare);

  const tips: string[] = [];
  if (water === 'Rainfed' || water === 'Low') {
    tips.push('Consider drought-resistant varieties and moisture conservation techniques like mulching.');
  }
  if (water === 'Excellent') {
    tips.push('With excellent water availability, you can grow water-intensive crops like Rice and Sugarcane.');
  }
  if (budget < sizeInAcres * 10000) {
    tips.push('Budget is limited. Focus on low-input crops like pulses and oilseeds for better returns.');
  }
  tips.push('Practice crop rotation between Kharif and Rabi seasons to maintain soil fertility.');
  tips.push('Consider intercropping to maximize land utilization and reduce risk.');

  return {
    farmSize,
    unit,
    waterAvailability: water,
    budget,
    season,
    kharif: kharifPlan,
    rabi: rabiPlan,
    tips,
  };
}

export default function FarmPlannerPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [farmSize, setFarmSize] = useState('');
  const [farmSizeUnit, setFarmSizeUnit] = useState('acres');
  const [waterAvailability, setWaterAvailability] = useState('');
  const [budget, setBudget] = useState('');
  const [preferredSeason, setPreferredSeason] = useState('');
  const [plan, setPlan] = useState<FarmPlan | null>(null);
  const [generating, setGenerating] = useState(false);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmSize || !waterAvailability || !budget || !preferredSeason) return;
    setGenerating(true);
    setTimeout(() => {
      const result = generatePlan(
        parseFloat(farmSize),
        farmSizeUnit,
        waterAvailability,
        parseInt(budget),
        preferredSeason
      );
      setPlan(result);
      setGenerating(false);
    }, 800);
  };

  const totalKharifCost = plan?.kharif.reduce((s, c) => s + c.estimatedCost, 0) || 0;
  const totalKharifRevenue = plan?.kharif.reduce((s, c) => s + c.expectedRevenue, 0) || 0;
  const totalRabiCost = plan?.rabi.reduce((s, c) => s + c.estimatedCost, 0) || 0;
  const totalRabiRevenue = plan?.rabi.reduce((s, c) => s + c.expectedRevenue, 0) || 0;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <h1 className="page-title flex items-center gap-3">
          <Tractor className="w-7 h-7 text-primary-600" />
          Farm Planner
        </h1>
        <p className="text-gray-500 text-sm mb-6">Generate an optimal crop plan for your farm based on your resources and preferences.</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4">Farm Details</h2>
              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="label-text">Farm Size *</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={farmSize}
                      onChange={(e) => setFarmSize(e.target.value)}
                      className="input-field flex-1"
                      placeholder="e.g. 5"
                      min="0.5"
                      step="0.5"
                      required
                    />
                    <select value={farmSizeUnit} onChange={(e) => setFarmSizeUnit(e.target.value)} className="input-field w-32">
                      <option value="acres">Acres</option>
                      <option value="hectares">Hectares</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label-text">Water Availability *</label>
                  <select
                    value={waterAvailability}
                    onChange={(e) => setWaterAvailability(e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="">Select water availability</option>
                    <option value="Excellent">Excellent - Canal/borewell with reliable supply</option>
                    <option value="Good">Good - Regular irrigation available</option>
                    <option value="Medium">Medium - Some irrigation, partial rainfed</option>
                    <option value="Low">Low - Mostly rainfed, limited irrigation</option>
                    <option value="Rainfed">Rainfed - No irrigation, rainfall only</option>
                  </select>
                </div>

                <div>
                  <label className="label-text">Budget (INR) *</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 100000"
                    min="5000"
                    step="1000"
                    required
                  />
                </div>

                <div>
                  <label className="label-text">Preferred Season *</label>
                  <select
                    value={preferredSeason}
                    onChange={(e) => setPreferredSeason(e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="">Select season</option>
                    <option value="Kharif">Kharif (Jun - Oct)</option>
                    <option value="Rabi">Rabi (Nov - Mar)</option>
                    <option value="Zaid">Zaid (Mar - Jun)</option>
                  </select>
                </div>

                <button type="submit" disabled={generating} className="btn-primary w-full flex items-center justify-center gap-2">
                  {generating ? (
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <Tractor className="w-4 h-4" />
                  )}
                  {generating ? 'Generating Plan...' : 'Generate Farm Plan'}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            {!plan ? (
              <div className="card p-12 text-center">
                <Sprout className="w-16 h-16 text-primary-200 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-dark mb-2">No Plan Generated Yet</h3>
                <p className="text-sm text-gray-500">Fill in your farm details and click Generate to get a personalized crop plan.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-dark">Yearly Farm Plan</h2>
                    <span className="text-xs bg-primary-100 text-primary-700 px-3 py-1 rounded-full font-medium">
                      {plan.farmSize} {plan.unit} | {plan.waterAvailability} Water
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-primary-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Total Budget</p>
                      <p className="text-lg font-bold text-primary-700">{formatCurrency(plan.budget)}</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Total Expected Revenue</p>
                      <p className="text-lg font-bold text-blue-700">{formatCurrency(totalKharifRevenue + totalRabiRevenue)}</p>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Estimated Profit</p>
                      <p className="text-lg font-bold text-amber-700">
                        {formatCurrency(totalKharifRevenue + totalRabiRevenue - totalKharifCost - totalRabiCost)}
                      </p>
                    </div>
                  </div>
                </div>

                {plan.kharif.length > 0 && (
                  <div className="card p-6">
                    <h3 className="font-semibold text-dark mb-1 flex items-center gap-2">
                      <span className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                        <span className="text-sm">🌧️</span>
                      </span>
                      Kharif Season (Jun - Oct)
                    </h3>
                    <p className="text-xs text-gray-500 mb-4">Cost: {formatCurrency(totalKharifCost)} | Revenue: {formatCurrency(totalKharifRevenue)}</p>
                    <div className="space-y-3">
                      {plan.kharif.map((crop, i) => (
                        <div key={i} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-dark">{crop.name}</span>
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{crop.duration}</span>
                            </div>
                            <span className="text-sm font-medium text-primary-700">{crop.areaShare} acres</span>
                          </div>
                          <p className="text-xs text-gray-500 mb-2">{crop.reason}</p>
                          <div className="flex gap-4 text-xs text-gray-600">
                            <span>Cost: {formatCurrency(crop.estimatedCost)}</span>
                            <span>Revenue: {formatCurrency(crop.expectedRevenue)}</span>
                            <span>Water: {crop.waterNeed}</span>
                          </div>
                          <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                            <div
                              className="bg-primary-500 h-1.5 rounded-full"
                              style={{ width: `${Math.min(100, (crop.expectedRevenue / crop.estimatedCost) * 30)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {plan.rabi.length > 0 && (
                  <div className="card p-6">
                    <h3 className="font-semibold text-dark mb-1 flex items-center gap-2">
                      <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm">❄️</span>
                      </span>
                      Rabi Season (Nov - Mar)
                    </h3>
                    <p className="text-xs text-gray-500 mb-4">Cost: {formatCurrency(totalRabiCost)} | Revenue: {formatCurrency(totalRabiRevenue)}</p>
                    <div className="space-y-3">
                      {plan.rabi.map((crop, i) => (
                        <div key={i} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-dark">{crop.name}</span>
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{crop.duration}</span>
                            </div>
                            <span className="text-sm font-medium text-primary-700">{crop.areaShare} acres</span>
                          </div>
                          <p className="text-xs text-gray-500 mb-2">{crop.reason}</p>
                          <div className="flex gap-4 text-xs text-gray-600">
                            <span>Cost: {formatCurrency(crop.estimatedCost)}</span>
                            <span>Revenue: {formatCurrency(crop.expectedRevenue)}</span>
                            <span>Water: {crop.waterNeed}</span>
                          </div>
                          <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                            <div
                              className="bg-blue-500 h-1.5 rounded-full"
                              style={{ width: `${Math.min(100, (crop.expectedRevenue / crop.estimatedCost) * 30)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {plan.kharif.length === 0 && plan.rabi.length === 0 && (
                  <div className="card p-8 text-center">
                    <p className="text-gray-500">No suitable crops found for your conditions. Try adjusting water availability or budget.</p>
                  </div>
                )}

                <div className="card p-6">
                  <h3 className="font-semibold text-dark mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary-500" />
                    Tips & Recommendations
                  </h3>
                  <ul className="space-y-2">
                    {plan.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <ArrowRight className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => { setPlan(null); setFarmSize(''); setWaterAvailability(''); setBudget(''); setPreferredSeason(''); }}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Start Over
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
