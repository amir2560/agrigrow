'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import type { Crop } from '@/types';
import {
  ArrowLeft, Droplets, Clock, Thermometer, CloudRain,
  FlaskConical, Sprout, Shovel, BookOpen, Bug, TrendingUp,
  ChevronDown, ChevronUp, Leaf, Wheat, Info, DollarSign
} from 'lucide-react';

function CultivationSection({ title, icon: Icon, content }: { title: string; icon: any; content?: string }) {
  const [open, setOpen] = useState(true);
  if (!content) return null;

  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-primary-500" />
          <span className="font-medium text-dark">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && (
        <div className="px-4 py-3 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
          {content}
        </div>
      )}
    </div>
  );
}

export default function CropDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [crop, setCrop] = useState<Crop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'growing' | 'cultivation' | 'pests' | 'economics'>('overview');

  useEffect(() => {
    loadCrop();
  }, [resolvedParams.slug]);

  async function loadCrop() {
    try {
      const data = await api.getCrop(resolvedParams.slug);
      setCrop(data as Crop);
    } catch (err: any) {
      setError(err.message || 'Failed to load crop details');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="page-container">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !crop) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="page-container">
          <div className="text-center py-20">
            <p className="text-red-600 mb-4">{error || 'Crop not found'}</p>
            <Link href="/crops" className="btn-primary">Back to Crops</Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'growing', label: 'Growing Conditions' },
    { key: 'cultivation', label: 'Cultivation Guide' },
    { key: 'pests', label: 'Pests & Diseases' },
    { key: 'economics', label: 'Economics' },
  ] as const;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <Link
          href="/crops"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Crops
        </Link>

        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-dark">{crop.name}</h1>
              {crop.scientific_name && (
                <p className="text-lg text-gray-500 italic mt-1">{crop.scientific_name}</p>
              )}
              {crop.family && (
                <p className="text-sm text-gray-400 mt-1">Family: {crop.family}</p>
              )}
            </div>
            <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center">
              <Leaf className="w-7 h-7 text-primary-500" />
            </div>
          </div>
          {crop.description && (
            <p className="text-gray-600 mt-4 leading-relaxed max-w-3xl">{crop.description}</p>
          )}
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.key
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-primary-50 border border-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-primary-500" />
                Quick Facts
              </h2>
              <div className="space-y-3">
                {crop.water_requirement && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-500 flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-blue-400" />
                      Water Requirement
                    </span>
                    <span className="text-sm font-medium text-dark">{crop.water_requirement}</span>
                  </div>
                )}
                {crop.growing_period_days && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-500 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-400" />
                      Growing Period
                    </span>
                    <span className="text-sm font-medium text-dark">{crop.growing_period_days} days</span>
                  </div>
                )}
                {crop.planting_seasons && crop.planting_seasons.length > 0 && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-500 flex items-center gap-2">
                      <Sprout className="w-4 h-4 text-green-400" />
                      Planting Seasons
                    </span>
                    <span className="text-sm font-medium text-dark">{crop.planting_seasons.join(', ')}</span>
                  </div>
                )}
                {crop.input_cost_level && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-500 flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-orange-400" />
                      Input Cost Level
                    </span>
                    <span className="text-sm font-medium text-dark">{crop.input_cost_level}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary-500" />
                Yield & Market
              </h2>
              <div className="space-y-3">
                {crop.yield_info && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Yield Information</p>
                    <p className="text-sm text-gray-700">{crop.yield_info}</p>
                  </div>
                )}
                {crop.market_info && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Market Information</p>
                    <p className="text-sm text-gray-700">{crop.market_info}</p>
                  </div>
                )}
                {!crop.yield_info && !crop.market_info && (
                  <p className="text-sm text-gray-500">No economic data available.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'growing' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4">Soil & Climate Requirements</h2>
              <div className="space-y-4">
                {crop.suitable_soil_types && crop.suitable_soil_types.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Suitable Soil Types</p>
                    <div className="flex flex-wrap gap-2">
                      {crop.suitable_soil_types.map((soil) => (
                        <span key={soil} className="px-3 py-1 bg-amber-50 text-amber-700 text-sm rounded-full">
                          {soil}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(crop.suitable_ph_min != null || crop.suitable_ph_max != null) && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-500 flex items-center gap-2">
                      <FlaskConical className="w-4 h-4 text-purple-400" />
                      pH Range
                    </span>
                    <span className="text-sm font-medium text-dark">
                      {crop.suitable_ph_min ?? '?'} - {crop.suitable_ph_max ?? '?'}
                    </span>
                  </div>
                )}

                {(crop.suitable_temp_min != null || crop.suitable_temp_max != null) && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-500 flex items-center gap-2">
                      <Thermometer className="w-4 h-4 text-red-400" />
                      Temperature Range
                    </span>
                    <span className="text-sm font-medium text-dark">
                      {crop.suitable_temp_min ?? '?'}°C - {crop.suitable_temp_max ?? '?'}°C
                    </span>
                  </div>
                )}

                {(crop.suitable_rainfall_min != null || crop.suitable_rainfall_max != null) && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-50">
                    <span className="text-sm text-gray-500 flex items-center gap-2">
                      <CloudRain className="w-4 h-4 text-blue-400" />
                      Rainfall Range
                    </span>
                    <span className="text-sm font-medium text-dark">
                      {crop.suitable_rainfall_min ?? '?'} - {crop.suitable_rainfall_max ?? '?'} mm
                    </span>
                  </div>
                )}

                {crop.water_requirement && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-500 flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-cyan-400" />
                      Water Requirement
                    </span>
                    <span className="text-sm font-medium text-dark">{crop.water_requirement}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4">Season & Duration</h2>
              <div className="space-y-4">
                {crop.planting_seasons && crop.planting_seasons.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Planting Seasons</p>
                    <div className="flex flex-wrap gap-2">
                      {crop.planting_seasons.map((season) => (
                        <span key={season} className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
                          {season}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {crop.growing_period_days && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Growing Period</p>
                    <div className="bg-primary-50 rounded-lg px-4 py-3">
                      <p className="text-2xl font-bold text-primary-700">{crop.growing_period_days} days</p>
                      <p className="text-sm text-primary-600">approximately {(crop.growing_period_days / 30).toFixed(1)} months</p>
                    </div>
                  </div>
                )}

                {crop.suitable_soil_types && crop.suitable_soil_types.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Best Soil Types</p>
                    <div className="space-y-1.5">
                      {crop.suitable_soil_types.map((soil) => (
                        <div key={soil} className="flex items-center gap-2 text-sm text-gray-700">
                          <div className="w-1.5 h-1.5 bg-primary-400 rounded-full" />
                          {soil}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cultivation' && (
          <div className="space-y-3">
            <CultivationSection title="Land Preparation" icon={Shovel} content={crop.land_preparation} />
            <CultivationSection title="Seed Selection" icon={Wheat} content={crop.seed_selection} />
            <CultivationSection title="Sowing Method" icon={Sprout} content={crop.sowing_method} />
            <CultivationSection title="Spacing" icon={Info} content={crop.spacing} />
            <CultivationSection title="Irrigation Guide" icon={Droplets} content={crop.irrigation_guide} />
            <CultivationSection title="Fertilization Guide" icon={Leaf} content={crop.fertilization_guide} />
            <CultivationSection title="Weeding Guide" icon={Bug} content={crop.weeding_guide} />
            <CultivationSection title="Harvesting Guide" icon={TrendingUp} content={crop.harvesting_guide} />

            {!crop.land_preparation && !crop.seed_selection && !crop.sowing_method && !crop.spacing &&
              !crop.irrigation_guide && !crop.fertilization_guide && !crop.weeding_guide && !crop.harvesting_guide && (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Cultivation guide not available for this crop.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'pests' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                <Bug className="w-5 h-5 text-red-500" />
                Common Pests
              </h2>
              {crop.common_pests && crop.common_pests.length > 0 ? (
                <div className="space-y-2">
                  {crop.common_pests.map((pest, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                      <div className="w-2 h-2 bg-red-400 rounded-full mt-1.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{pest}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No pest information available.</p>
              )}
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-amber-500" />
                Common Diseases
              </h2>
              {crop.common_diseases && crop.common_diseases.length > 0 ? (
                <div className="space-y-2">
                  {crop.common_diseases.map((disease, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg">
                      <div className="w-2 h-2 bg-amber-400 rounded-full mt-1.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{disease}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No disease information available.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'economics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary-500" />
                Input Cost & Yield
              </h2>
              <div className="space-y-4">
                {crop.input_cost_level && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Input Cost Level</p>
                    <div className="bg-primary-50 rounded-lg px-4 py-3">
                      <p className="text-lg font-semibold text-primary-700">{crop.input_cost_level}</p>
                    </div>
                  </div>
                )}
                {crop.yield_info && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Yield Information</p>
                    <p className="text-sm text-gray-700 leading-relaxed">{crop.yield_info}</p>
                  </div>
                )}
                {!crop.input_cost_level && !crop.yield_info && (
                  <p className="text-sm text-gray-500">No economic data available.</p>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Market Information
              </h2>
              {crop.market_info ? (
                <p className="text-sm text-gray-700 leading-relaxed">{crop.market_info}</p>
              ) : (
                <p className="text-sm text-gray-500">No market information available.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
