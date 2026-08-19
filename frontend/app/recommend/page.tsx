'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { SOIL_TYPES, getCurrentSeason } from '@/lib/utils';
import type { Field } from '@/types';
import { Loader2, Brain, ChevronDown } from 'lucide-react';

export default function RecommendPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [fieldId, setFieldId] = useState('');
  const [nitrogen, setNitrogen] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [potassium, setPotassium] = useState('');
  const [ph, setPh] = useState('');
  const [organicCarbon, setOrganicCarbon] = useState('');
  const [moisture, setMoisture] = useState('');
  const [soilType, setSoilType] = useState('');
  const [temperature, setTemperature] = useState('');
  const [humidity, setHumidity] = useState('');
  const [rainfall, setRainfall] = useState('');
  const [season, setSeason] = useState(getCurrentSeason());
  const [irrigation, setIrrigation] = useState('');
  const [waterAvailability, setWaterAvailability] = useState('');
  const [previousCrop, setPreviousCrop] = useState('');
  const [organicPreference, setOrganicPreference] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) {
      api.listFields().then((data) => setFields(data as Field[])).catch(() => {});
      setLoading(false);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload: any = {
        nitrogen: nitrogen ? parseFloat(nitrogen) : undefined,
        phosphorus: phosphorus ? parseFloat(phosphorus) : undefined,
        potassium: potassium ? parseFloat(potassium) : undefined,
        ph: ph ? parseFloat(ph) : undefined,
        organic_carbon: organicCarbon ? parseFloat(organicCarbon) : undefined,
        moisture: moisture ? parseFloat(moisture) : undefined,
        soil_type: soilType || undefined,
        temperature: temperature ? parseFloat(temperature) : undefined,
        humidity: humidity ? parseFloat(humidity) : undefined,
        rainfall: rainfall ? parseFloat(rainfall) : undefined,
        season: season || undefined,
        irrigation: irrigation || undefined,
        water_availability: waterAvailability || undefined,
        previous_crop: previousCrop || undefined,
        organic_preference: organicPreference,
        field_id: fieldId ? parseInt(fieldId) : undefined,
      };

      const result = await api.createRecommendation(payload);
      router.push(`/recommend/results?id=${result.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create recommendation');
    } finally {
      setSubmitting(false);
    }
  };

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
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Brain className="w-8 h-8 text-primary-500" />
            <h1 className="page-title mb-0">Crop Recommendation</h1>
          </div>

          <div className="card p-6 sm:p-8">
            {error && (
              <div className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg mb-4">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {fields.length > 0 && (
                <div>
                  <label className="label-text">Link to Field (optional)</label>
                  <select value={fieldId} onChange={(e) => setFieldId(e.target.value)} className="input-field">
                    <option value="">None</option>
                    {fields.map((f) => (
                      <option key={f.id} value={f.id}>{f.name} ({f.area} {f.area_unit})</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-dark mb-3">Soil Parameters</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="label-text">Nitrogen (kg/ha)</label>
                    <input
                      type="number"
                      value={nitrogen}
                      onChange={(e) => setNitrogen(e.target.value)}
                      className="input-field"
                      placeholder="e.g. 40"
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
                      placeholder="e.g. 20"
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
                      placeholder="e.g. 30"
                      min="0"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="label-text">Soil pH</label>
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
                      placeholder="e.g. 35"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="label-text">Soil Type</label>
                    <select value={soilType} onChange={(e) => setSoilType(e.target.value)} className="input-field">
                      <option value="">Select Soil Type</option>
                      {SOIL_TYPES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-dark mb-3">Weather & Climate</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="label-text">Temperature (°C)</label>
                    <input
                      type="number"
                      value={temperature}
                      onChange={(e) => setTemperature(e.target.value)}
                      className="input-field"
                      placeholder="e.g. 28"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="label-text">Humidity (%)</label>
                    <input
                      type="number"
                      value={humidity}
                      onChange={(e) => setHumidity(e.target.value)}
                      className="input-field"
                      placeholder="e.g. 65"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="label-text">Rainfall (mm)</label>
                    <input
                      type="number"
                      value={rainfall}
                      onChange={(e) => setRainfall(e.target.value)}
                      className="input-field"
                      placeholder="e.g. 1200"
                      min="0"
                      step="1"
                    />
                  </div>
                  <div>
                    <label className="label-text">Season</label>
                    <select value={season} onChange={(e) => setSeason(e.target.value)} className="input-field">
                      <option value="Kharif">Kharif (Jun-Oct)</option>
                      <option value="Rabi">Rabi (Nov-Mar)</option>
                      <option value="Zaid">Zaid (Mar-Jun)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-dark mb-3">Water & Farming</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Irrigation Type</label>
                    <select value={irrigation} onChange={(e) => setIrrigation(e.target.value)} className="input-field">
                      <option value="">Select Type</option>
                      <option value="drip">Drip</option>
                      <option value="sprinkler">Sprinkler</option>
                      <option value="flood">Flood</option>
                      <option value="rainfed">Rainfed</option>
                      <option value="none">None</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Water Availability</label>
                    <select value={waterAvailability} onChange={(e) => setWaterAvailability(e.target.value)} className="input-field">
                      <option value="">Select Level</option>
                      <option value="abundant">Abundant</option>
                      <option value="moderate">Moderate</option>
                      <option value="limited">Limited</option>
                      <option value="scarce">Scarce</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Previous Crop</label>
                    <input
                      type="text"
                      value={previousCrop}
                      onChange={(e) => setPreviousCrop(e.target.value)}
                      className="input-field"
                      placeholder="e.g. Wheat"
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <input
                      type="checkbox"
                      id="organic"
                      checked={organicPreference}
                      onChange={(e) => setOrganicPreference(e.target.checked)}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <label htmlFor="organic" className="text-sm font-medium text-gray-700 cursor-pointer">
                      Prefer organic / low-chemical crops
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
                  {submitting ? 'Analyzing...' : 'Get Recommendation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
