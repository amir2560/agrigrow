'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import type { Crop } from '@/types';
import { Calendar, Sprout, Droplets, Sun, Flower2, Apple, Scissors, Tractor, Loader2 } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface Activity {
  month: number;
  label: string;
  type: 'land_prep' | 'sowing' | 'irrigation' | 'vegetative' | 'flowering' | 'fruiting' | 'harvest';
}

const ACTIVITY_STYLES: Record<string, { color: string; bg: string; icon: React.ReactNode }> = {
  land_prep: { color: 'text-amber-700', bg: 'bg-amber-100', icon: <Tractor className="w-3.5 h-3.5" /> },
  sowing: { color: 'text-green-700', bg: 'bg-green-100', icon: <Sprout className="w-3.5 h-3.5" /> },
  irrigation: { color: 'text-blue-700', bg: 'bg-blue-100', icon: <Droplets className="w-3.5 h-3.5" /> },
  vegetative: { color: 'text-emerald-700', bg: 'bg-emerald-100', icon: <Sun className="w-3.5 h-3.5" /> },
  flowering: { color: 'text-pink-700', bg: 'bg-pink-100', icon: <Flower2 className="w-3.5 h-3.5" /> },
  fruited: { color: 'text-orange-700', bg: 'bg-orange-100', icon: <Apple className="w-3.5 h-3.5" /> },
  harvest: { color: 'text-red-700', bg: 'bg-red-100', icon: <Scissors className="w-3.5 h-3.5" /> },
};

const CROP_CALENDARS: Record<string, Activity[]> = {
  'Rice': [
    { month: 5, label: 'Land Preparation', type: 'land_prep' },
    { month: 5, label: 'Nursery Sowing', type: 'sowing' },
    { month: 6, label: 'Transplanting', type: 'sowing' },
    { month: 6, label: 'Flood Irrigation', type: 'irrigation' },
    { month: 7, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 8, label: 'Flowering', type: 'flowering' },
    { month: 9, label: 'Grain Filling', type: 'fruiting' },
    { month: 9, label: 'Harvesting', type: 'harvest' },
  ],
  'Wheat': [
    { month: 10, label: 'Land Preparation', type: 'land_prep' },
    { month: 10, label: 'Sowing', type: 'sowing' },
    { month: 11, label: 'Irrigation', type: 'irrigation' },
    { month: 0, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 1, label: 'Tillering', type: 'vegetative' },
    { month: 2, label: 'Flowering', type: 'flowering' },
    { month: 3, label: 'Grain Filling', type: 'fruiting' },
    { month: 4, label: 'Harvesting', type: 'harvest' },
  ],
  'Maize': [
    { month: 5, label: 'Land Preparation', type: 'land_prep' },
    { month: 6, label: 'Sowing', type: 'sowing' },
    { month: 6, label: 'Irrigation', type: 'irrigation' },
    { month: 7, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 7, label: 'Tasseling', type: 'flowering' },
    { month: 8, label: 'Grain Development', type: 'fruiting' },
    { month: 9, label: 'Harvesting', type: 'harvest' },
  ],
  'Cotton': [
    { month: 4, label: 'Land Preparation', type: 'land_prep' },
    { month: 5, label: 'Sowing', type: 'sowing' },
    { month: 6, label: 'Irrigation', type: 'irrigation' },
    { month: 7, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 8, label: 'Flowering', type: 'flowering' },
    { month: 9, label: 'Boll Formation', type: 'fruiting' },
    { month: 10, label: 'Picking', type: 'harvest' },
  ],
  'Sugarcane': [
    { month: 1, label: 'Land Preparation', type: 'land_prep' },
    { month: 2, label: 'Planting', type: 'sowing' },
    { month: 3, label: 'Irrigation', type: 'irrigation' },
    { month: 5, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 8, label: 'Tillering', type: 'vegetative' },
    { month: 11, label: 'Maturity', type: 'fruiting' },
    { month: 1, label: 'Harvesting', type: 'harvest' },
  ],
  'Soybean': [
    { month: 5, label: 'Land Preparation', type: 'land_prep' },
    { month: 6, label: 'Sowing', type: 'sowing' },
    { month: 6, label: 'Irrigation', type: 'irrigation' },
    { month: 7, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 8, label: 'Flowering', type: 'flowering' },
    { month: 8, label: 'Pod Development', type: 'fruiting' },
    { month: 9, label: 'Harvesting', type: 'harvest' },
  ],
  'Groundnut': [
    { month: 5, label: 'Land Preparation', type: 'land_prep' },
    { month: 6, label: 'Sowing', type: 'sowing' },
    { month: 7, label: 'Irrigation', type: 'irrigation' },
    { month: 7, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 8, label: 'Flowering', type: 'flowering' },
    { month: 8, label: 'Peg Formation', type: 'fruiting' },
    { month: 9, label: 'Harvesting', type: 'harvest' },
  ],
  'Chickpea': [
    { month: 10, label: 'Land Preparation', type: 'land_prep' },
    { month: 10, label: 'Sowing', type: 'sowing' },
    { month: 11, label: 'Irrigation', type: 'irrigation' },
    { month: 0, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 1, label: 'Flowering', type: 'flowering' },
    { month: 2, label: 'Pod Filling', type: 'fruiting' },
    { month: 3, label: 'Harvesting', type: 'harvest' },
  ],
  'Mustard': [
    { month: 10, label: 'Land Preparation', type: 'land_prep' },
    { month: 10, label: 'Sowing', type: 'sowing' },
    { month: 11, label: 'Irrigation', type: 'irrigation' },
    { month: 0, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 1, label: 'Flowering', type: 'flowering' },
    { month: 2, label: 'Pod Development', type: 'fruiting' },
    { month: 3, label: 'Harvesting', type: 'harvest' },
  ],
  'Pigeon Pea': [
    { month: 6, label: 'Land Preparation', type: 'land_prep' },
    { month: 6, label: 'Sowing', type: 'sowing' },
    { month: 7, label: 'Irrigation', type: 'irrigation' },
    { month: 8, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 10, label: 'Flowering', type: 'flowering' },
    { month: 11, label: 'Pod Development', type: 'fruiting' },
    { month: 1, label: 'Harvesting', type: 'harvest' },
  ],
  'Lentil': [
    { month: 10, label: 'Land Preparation', type: 'land_prep' },
    { month: 11, label: 'Sowing', type: 'sowing' },
    { month: 0, label: 'Irrigation', type: 'irrigation' },
    { month: 1, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 2, label: 'Flowering', type: 'flowering' },
    { month: 2, label: 'Pod Filling', type: 'fruiting' },
    { month: 3, label: 'Harvesting', type: 'harvest' },
  ],
  'Potato': [
    { month: 10, label: 'Land Preparation', type: 'land_prep' },
    { month: 10, label: 'Planting', type: 'sowing' },
    { month: 11, label: 'Irrigation', type: 'irrigation' },
    { month: 0, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 1, label: 'Tuber Formation', type: 'fruiting' },
    { month: 2, label: 'Tuber Bulking', type: 'fruiting' },
    { month: 3, label: 'Harvesting', type: 'harvest' },
  ],
  'Barley': [
    { month: 10, label: 'Land Preparation', type: 'land_prep' },
    { month: 11, label: 'Sowing', type: 'sowing' },
    { month: 0, label: 'Irrigation', type: 'irrigation' },
    { month: 1, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 2, label: 'Flowering', type: 'flowering' },
    { month: 3, label: 'Grain Filling', type: 'fruiting' },
    { month: 4, label: 'Harvesting', type: 'harvest' },
  ],
  'Sunflower': [
    { month: 5, label: 'Land Preparation', type: 'land_prep' },
    { month: 6, label: 'Sowing', type: 'sowing' },
    { month: 7, label: 'Irrigation', type: 'irrigation' },
    { month: 7, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 8, label: 'Flowering', type: 'flowering' },
    { month: 9, label: 'Seed Development', type: 'fruiting' },
    { month: 9, label: 'Harvesting', type: 'harvest' },
  ],
  'Onion': [
    { month: 9, label: 'Land Preparation', type: 'land_prep' },
    { month: 10, label: 'Sowing', type: 'sowing' },
    { month: 11, label: 'Irrigation', type: 'irrigation' },
    { month: 0, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 1, label: 'Bulbing', type: 'fruiting' },
    { month: 2, label: 'Bulb Maturation', type: 'fruiting' },
    { month: 3, label: 'Harvesting', type: 'harvest' },
  ],
  'Tomato': [
    { month: 0, label: 'Nursary Sowing', type: 'sowing' },
    { month: 1, label: 'Land Preparation', type: 'land_prep' },
    { month: 1, label: 'Transplanting', type: 'sowing' },
    { month: 2, label: 'Irrigation', type: 'irrigation' },
    { month: 2, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 3, label: 'Flowering', type: 'flowering' },
    { month: 3, label: 'Fruiting', type: 'fruiting' },
    { month: 4, label: 'Harvesting', type: 'harvest' },
  ],
  'Watermelon': [
    { month: 2, label: 'Nursery Sowing', type: 'sowing' },
    { month: 2, label: 'Land Preparation', type: 'land_prep' },
    { month: 3, label: 'Transplanting', type: 'sowing' },
    { month: 3, label: 'Irrigation', type: 'irrigation' },
    { month: 4, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 4, label: 'Flowering', type: 'flowering' },
    { month: 5, label: 'Fruit Development', type: 'fruiting' },
    { month: 5, label: 'Harvesting', type: 'harvest' },
  ],
  'Moong': [
    { month: 3, label: 'Land Preparation', type: 'land_prep' },
    { month: 3, label: 'Sowing', type: 'sowing' },
    { month: 4, label: 'Irrigation', type: 'irrigation' },
    { month: 4, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 5, label: 'Flowering', type: 'flowering' },
    { month: 5, label: 'Pod Development', type: 'fruiting' },
    { month: 6, label: 'Harvesting', type: 'harvest' },
  ],
  'Urad': [
    { month: 3, label: 'Land Preparation', type: 'land_prep' },
    { month: 4, label: 'Sowing', type: 'sowing' },
    { month: 4, label: 'Irrigation', type: 'irrigation' },
    { month: 5, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 5, label: 'Flowering', type: 'flowering' },
    { month: 6, label: 'Pod Development', type: 'fruiting' },
    { month: 7, label: 'Harvesting', type: 'harvest' },
  ],
};

function generateDefaultCalendar(cropName: string): Activity[] {
  return [
    { month: 0, label: 'Land Preparation', type: 'land_prep' },
    { month: 1, label: 'Sowing', type: 'sowing' },
    { month: 2, label: 'Irrigation', type: 'irrigation' },
    { month: 4, label: 'Vegetative Stage', type: 'vegetative' },
    { month: 6, label: 'Flowering', type: 'flowering' },
    { month: 8, label: 'Fruiting', type: 'fruiting' },
    { month: 10, label: 'Harvesting', type: 'harvest' },
  ];
}

export default function CropCalendarPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [loading, setLoading] = useState(false);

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

  const getCalendar = (cropName: string): Activity[] => {
    if (CROP_CALENDARS[cropName]) return CROP_CALENDARS[cropName];
    return generateDefaultCalendar(cropName);
  };

  const calendar = selectedCrop ? getCalendar(selectedCrop) : [];

  const monthActivities: { month: number; activities: Activity[] }[] = MONTHS.map((_, i) => ({
    month: i,
    activities: calendar.filter((a) => a.month === i),
  }));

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
          <Calendar className="w-7 h-7 text-primary-600" />
          Crop Calendar
        </h1>
        <p className="text-gray-500 text-sm mb-6">View a 12-month timeline of farming activities for any crop.</p>

        <div className="card p-6 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Select Crop *</label>
              <select
                value={selectedCrop}
                onChange={(e) => { setSelectedCrop(e.target.value); setLoading(true); setTimeout(() => setLoading(false), 300); }}
                className="input-field"
              >
                <option value="">Choose a crop</option>
                {loadingCrops ? (
                  <option disabled>Loading crops...</option>
                ) : (
                  crops.map((crop) => (
                    <option key={crop.id} value={crop.name}>{crop.name}</option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="label-text">Region (optional)</label>
              <input
                type="text"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="input-field"
                placeholder="e.g. Punjab, Maharashtra..."
              />
            </div>
          </div>
        </div>

        {!selectedCrop ? (
          <div className="card p-12 text-center">
            <Calendar className="w-16 h-16 text-primary-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-dark mb-2">Select a Crop</h3>
            <p className="text-sm text-gray-500">Choose a crop from the dropdown to view its farming calendar.</p>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-1">{selectedCrop} - Annual Calendar</h2>
              <p className="text-xs text-gray-500 mb-4">
                {selectedRegion ? `Region: ${selectedRegion} | ` : ''}Timeline shows key farming activities by month.
              </p>

              <div className="grid grid-cols-12 gap-1 mb-4">
                {MONTHS.map((month, i) => {
                  const monthAct = monthActivities[i];
                  const hasActivities = monthAct.activities.length > 0;
                  const primaryType = hasActivities ? monthAct.activities[0].type : null;

                  return (
                    <div key={month} className="text-center">
                      <div className="text-xs font-medium text-gray-500 mb-1">{month}</div>
                      <div
                        className={`h-10 rounded-lg flex items-center justify-center transition-all ${
                          hasActivities
                            ? `${ACTIVITY_STYLES[primaryType!].bg} border-2 border-current ${ACTIVITY_STYLES[primaryType!].color}`
                            : 'bg-gray-50 border border-gray-100'
                        }`}
                      >
                        {hasActivities && (
                          <div className="flex flex-col items-center gap-0.5">
                            {monthAct.activities.map((a, j) => (
                              <span key={j} className={`text-[7px] leading-none font-medium ${ACTIVITY_STYLES[a.type].color}`}>
                                {a.label.split(' ')[0]}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="font-semibold text-dark mb-4">Activity Details</h3>
              <div className="space-y-3">
                {calendar.map((activity, i) => {
                  const style = ACTIVITY_STYLES[activity.type];
                  return (
                    <div key={i} className={`flex items-center gap-3 p-3 rounded-lg ${style.bg}`}>
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center ${style.color}`}>
                        {style.icon}
                      </span>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${style.color}`}>{activity.label}</p>
                        <p className="text-xs text-gray-500">{MONTHS[activity.month]}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="font-semibold text-dark mb-3">Legend</h3>
              <div className="flex flex-wrap gap-3">
                {Object.entries(ACTIVITY_STYLES).map(([key, style]) => (
                  <div key={key} className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center ${style.bg} ${style.color}`}>
                      {style.icon}
                    </span>
                    <span className="text-xs text-gray-600 capitalize">{key.replace('_', ' ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
