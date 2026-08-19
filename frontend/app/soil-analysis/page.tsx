'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { SOIL_TYPES } from '@/lib/utils';
import { Loader2, Beaker, CheckCircle, AlertTriangle, Sprout, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface SoilAnalysisResult {
  health_score: number;
  nitrogen_status: string;
  phosphorus_status: string;
  potassium_status: string;
  ph_status: string;
  organic_matter_status: string;
  suitable_crops?: string[];
  attention_areas?: string[];
  recommendations?: string[];
}

function HealthGauge({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  let color = '#22C55E';
  let label = 'Good';
  if (score < 40) {
    color = '#EF4444';
    label = 'Poor';
  } else if (score < 70) {
    color = '#F59E0B';
    label = 'Moderate';
  }

  return (
    <div className="flex flex-col items-center">
      <svg width="130" height="130" className="transform -rotate-90">
        <circle
          cx="65"
          cy="65"
          r="45"
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="10"
        />
        <circle
          cx="65"
          cy="65"
          r="45"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute mt-8 text-center">
        <p className="text-3xl font-bold text-dark">{score}</p>
        <p className="text-sm font-medium" style={{ color }}>{label}</p>
      </div>
    </div>
  );
}

function StatusBadge({ label, status }: { label: string; status: string }) {
  const isGood = status.toLowerCase().includes('good') || status.toLowerCase().includes('optimal') || status.toLowerCase().includes('high');
  const isLow = status.toLowerCase().includes('low') || status.toLowerCase().includes('deficient') || status.toLowerCase().includes('poor');

  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-b-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className={`text-sm font-medium px-2 py-0.5 rounded-full ${
        isGood ? 'bg-green-50 text-green-700' : isLow ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-700'
      }`}>
        {status}
      </span>
    </div>
  );
}

export default function SoilAnalysisPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SoilAnalysisResult | null>(null);
  const [error, setError] = useState('');

  const [nitrogen, setNitrogen] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [potassium, setPotassium] = useState('');
  const [ph, setPh] = useState('');
  const [organicCarbon, setOrganicCarbon] = useState('');
  const [moisture, setMoisture] = useState('');
  const [soilType, setSoilType] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const data: Record<string, any> = {};
      if (nitrogen !== '') data.nitrogen = parseFloat(nitrogen);
      if (phosphorus !== '') data.phosphorus = parseFloat(phosphorus);
      if (potassium !== '') data.potassium = parseFloat(potassium);
      if (ph !== '') data.ph = parseFloat(ph);
      if (organicCarbon !== '') data.organic_carbon = parseFloat(organicCarbon);
      if (moisture !== '') data.moisture = parseFloat(moisture);
      if (soilType) data.soil_type = soilType;

      const res = await api.analyzeSoil(data);
      setResult(res as SoilAnalysisResult);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze soil');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="page-title">Soil Health Analysis</h1>
          <p className="text-gray-600">
            Enter your soil test data to get a comprehensive analysis and crop recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-dark mb-6 flex items-center gap-2">
              <Beaker className="w-5 h-5 text-primary-500" />
              Soil Test Data
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg">{error}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Nitrogen (kg/ha)</label>
                  <input
                    type="number"
                    value={nitrogen}
                    onChange={(e) => setNitrogen(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 280"
                    min="0"
                    step="0.1"
                  />
                </div>
                <div>
                  <label className="label-text">Phosphorus (kg/ha)</label>
                  <input
                    type="number"
                    value={phosphorus}
                    onChange={(e) => setPhosphorus(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 25"
                    min="0"
                    step="0.1"
                  />
                </div>
                <div>
                  <label className="label-text">Potassium (kg/ha)</label>
                  <input
                    type="number"
                    value={potassium}
                    onChange={(e) => setPotassium(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 180"
                    min="0"
                    step="0.1"
                  />
                </div>
                <div>
                  <label className="label-text">pH Level</label>
                  <input
                    type="number"
                    value={ph}
                    onChange={(e) => setPh(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 6.5"
                    min="0"
                    max="14"
                    step="0.1"
                  />
                </div>
                <div>
                  <label className="label-text">Organic Carbon (%)</label>
                  <input
                    type="number"
                    value={organicCarbon}
                    onChange={(e) => setOrganicCarbon(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 0.5"
                    min="0"
                    max="10"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="label-text">Moisture (%)</label>
                  <input
                    type="number"
                    value={moisture}
                    onChange={(e) => setMoisture(e.target.value)}
                    className="input-field"
                    placeholder="e.g. 30"
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Soil Type</label>
                <select
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select soil type (optional)</option>
                  {SOIL_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Beaker className="w-4 h-4" />
                    Analyze Soil
                  </>
                )}
              </button>

              <Link
                href="/soil-guide"
                className="btn-secondary w-full flex items-center justify-center gap-2 text-sm"
              >
                Learn about soil types
                <ArrowRight className="w-3 h-3" />
              </Link>
            </form>
          </div>

          <div>
            {loading ? (
              <div className="card p-8 flex flex-col items-center justify-center min-h-[400px]">
                <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mb-4" />
                <p className="text-gray-500">Analyzing your soil data...</p>
              </div>
            ) : result ? (
              <div className="space-y-6">
                <div className="card p-6 flex flex-col items-center">
                  <h3 className="text-lg font-semibold text-dark mb-4">Soil Health Score</h3>
                  <div className="relative">
                    <HealthGauge score={result.health_score} />
                  </div>
                </div>

                <div className="card p-6">
                  <h3 className="text-lg font-semibold text-dark mb-4">Nutrient Status</h3>
                  <div className="space-y-0">
                    <StatusBadge label="Nitrogen" status={result.nitrogen_status} />
                    <StatusBadge label="Phosphorus" status={result.phosphorus_status} />
                    <StatusBadge label="Potassium" status={result.potassium_status} />
                    <StatusBadge label="pH Level" status={result.ph_status} />
                    <StatusBadge label="Organic Matter" status={result.organic_matter_status} />
                  </div>
                </div>

                {result.suitable_crops && result.suitable_crops.length > 0 && (
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                      <Sprout className="w-5 h-5 text-primary-500" />
                      Suitable Crops
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.suitable_crops.map((crop) => (
                        <span
                          key={crop}
                          className="px-3 py-1.5 bg-primary-50 text-primary-700 text-sm font-medium rounded-full"
                        >
                          {crop}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {result.attention_areas && result.attention_areas.length > 0 && (
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                      Areas Needing Attention
                    </h3>
                    <div className="space-y-2">
                      {result.attention_areas.map((area, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-amber-50 rounded-lg px-3 py-2">
                          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          {area}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.recommendations && result.recommendations.length > 0 && (
                  <div className="card p-6">
                    <h3 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      Recommendations
                    </h3>
                    <div className="space-y-2">
                      {result.recommendations.map((rec, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-green-50 rounded-lg px-3 py-2">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="card p-8 flex flex-col items-center justify-center min-h-[400px]">
                <Beaker className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg text-center">Enter your soil test data and click analyze to see results.</p>
                <p className="text-gray-400 text-sm text-center mt-2">
                  You can get soil test data from your nearest agricultural laboratory.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
