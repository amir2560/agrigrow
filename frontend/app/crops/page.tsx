'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import type { Crop } from '@/types';
import { Search, Droplets, Clock, Sprout, Leaf } from 'lucide-react';

function CropSearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      <input
        type="text"
        placeholder="Search crops by name, season, or soil type..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field pl-10"
      />
    </div>
  );
}

function CropSearchBarWrapper({ onSearch }: { onSearch: (v: string) => void }) {
  const searchParams = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search)
    : new URLSearchParams();
  const initial = searchParams.get('q') || '';
  const [value, setValue] = useState(initial);

  useEffect(() => {
    onSearch(value);
  }, [value]);

  return <CropSearchBar value={value} onChange={setValue} />;
}

export default function CropsPage() {
  const router = useRouter();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCrops();
  }, []);

  async function loadCrops() {
    try {
      const data = await api.listCrops();
      setCrops(data as Crop[]);
    } catch (err: any) {
      setError(err.message || 'Failed to load crops');
    } finally {
      setLoading(false);
    }
  }

  const filteredCrops = crops.filter((crop) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      crop.name.toLowerCase().includes(q) ||
      (crop.scientific_name && crop.scientific_name.toLowerCase().includes(q)) ||
      (crop.planting_seasons && crop.planting_seasons.some((s) => s.toLowerCase().includes(q))) ||
      (crop.suitable_soil_types && crop.suitable_soil_types.some((s) => s.toLowerCase().includes(q))) ||
      (crop.water_requirement && crop.water_requirement.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="page-title">Crop Encyclopedia</h1>
          <p className="text-gray-600">
            Browse all available crops and learn about their growing requirements.
          </p>
        </div>

        <div className="mb-6 max-w-xl">
          <Suspense fallback={<input className="input-field" placeholder="Search crops..." disabled />}>
            <CropSearchBarWrapper onSearch={setSearchQuery} />
          </Suspense>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>
        ) : filteredCrops.length === 0 ? (
          <div className="text-center py-20">
            <Sprout className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              {searchQuery ? 'No crops found matching your search.' : 'No crops available yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCrops.map((crop) => (
              <Link
                key={crop.id}
                href={`/crops/${crop.slug}`}
                className="card-hover p-5 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-dark group-hover:text-primary-700 transition-colors">
                      {crop.name}
                    </h3>
                    {crop.scientific_name && (
                      <p className="text-sm text-gray-500 italic">{crop.scientific_name}</p>
                    )}
                  </div>
                  <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center flex-shrink-0">
                    <Leaf className="w-5 h-5 text-primary-500" />
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  {crop.water_requirement && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Droplets className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <span>Water: {crop.water_requirement}</span>
                    </div>
                  )}
                  {crop.growing_period_days && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      <span>Growing period: {crop.growing_period_days} days</span>
                    </div>
                  )}
                  {crop.planting_seasons && crop.planting_seasons.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Sprout className="w-4 h-4 text-green-400 flex-shrink-0" />
                      <span>Seasons: {crop.planting_seasons.join(', ')}</span>
                    </div>
                  )}
                </div>

                {crop.planting_seasons && crop.planting_seasons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-gray-100">
                    {crop.planting_seasons.map((season) => (
                      <span
                        key={season}
                        className="px-2 py-0.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-full"
                      >
                        {season}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
