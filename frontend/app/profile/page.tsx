'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { INDIAN_STATES } from '@/lib/utils';
import { Loader2, Save, User } from 'lucide-react';

export default function ProfilePage() {
  const { user, profile, isLoading, refreshProfile } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [language, setLanguage] = useState('en');
  const [country, setCountry] = useState('India');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [farmSize, setFarmSize] = useState('');
  const [irrigationAvailability, setIrrigationAvailability] = useState(false);
  const [waterSource, setWaterSource] = useState('');
  const [farmingExperience, setFarmingExperience] = useState('');
  const [preferredCrops, setPreferredCrops] = useState('');
  const [organicFarming, setOrganicFarming] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (profile) {
      setLanguage(profile.language || 'en');
      setCountry(profile.country || 'India');
      setState(profile.state || '');
      setDistrict(profile.district || '');
      setVillage(profile.village || '');
      setFarmSize(profile.farm_size?.toString() || '');
      setIrrigationAvailability(profile.irrigation_availability || false);
      setWaterSource(profile.water_source || '');
      setFarmingExperience(profile.farming_experience?.toString() || '');
      setPreferredCrops(profile.preferred_crops || '');
      setOrganicFarming(profile.organic_farming || false);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await api.updateProfile({
        language,
        country,
        state,
        district,
        village,
        farm_size: farmSize ? parseFloat(farmSize) : undefined,
        irrigation_availability: irrigationAvailability,
        water_source: waterSource,
        farming_experience: farmingExperience ? parseInt(farmingExperience) : undefined,
        preferred_crops: preferredCrops,
        organic_farming: organicFarming,
      });
      await refreshProfile();
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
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
        <h1 className="page-title">My Profile</h1>

        <div className="max-w-3xl">
          <div className="card p-6 sm:p-8">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-dark">{user.name}</h2>
                <p className="text-sm text-gray-500">{user.email}</p>
                <p className="text-xs text-gray-400 mt-0.5">Member since {new Date(user.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg">{error}</div>
              )}
              {success && (
                <div className="bg-green-50 text-green-700 text-sm px-4 py-2 rounded-lg">{success}</div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-dark mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field"
                      disabled
                    />
                    <p className="text-xs text-gray-400 mt-1">Contact support to change your name</p>
                  </div>
                  <div>
                    <label className="label-text">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="label-text">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="input-field"
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>
                  <div>
                    <label className="label-text">Language</label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="input-field"
                    >
                      <option value="en">English</option>
                      <option value="hi">Hindi</option>
                      <option value="ta">Tamil</option>
                      <option value="te">Telugu</option>
                      <option value="kn">Kannada</option>
                      <option value="ml">Malayalam</option>
                      <option value="bn">Bengali</option>
                      <option value="mr">Marathi</option>
                      <option value="gu">Gujarati</option>
                      <option value="pa">Punjabi</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-dark mb-4">Location</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Country</label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">State</label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select State</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label-text">District</label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="input-field"
                      placeholder="Enter district"
                    />
                  </div>
                  <div>
                    <label className="label-text">Village</label>
                    <input
                      type="text"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      className="input-field"
                      placeholder="Enter village"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-dark mb-4">Farm Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Farm Size (acres)</label>
                    <input
                      type="number"
                      value={farmSize}
                      onChange={(e) => setFarmSize(e.target.value)}
                      className="input-field"
                      placeholder="e.g. 5.5"
                      min="0"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="label-text">Farming Experience (years)</label>
                    <input
                      type="number"
                      value={farmingExperience}
                      onChange={(e) => setFarmingExperience(e.target.value)}
                      className="input-field"
                      placeholder="e.g. 10"
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="label-text">Water Source</label>
                    <select
                      value={waterSource}
                      onChange={(e) => setWaterSource(e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select source</option>
                      <option value="borewell">Borewell</option>
                      <option value="canal">Canal</option>
                      <option value="river">River</option>
                      <option value="rainwater">Rainwater</option>
                      <option value="pond">Pond</option>
                      <option value="drip">Drip Irrigation</option>
                      <option value="sprinkler">Sprinkler</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Preferred Crops</label>
                    <input
                      type="text"
                      value={preferredCrops}
                      onChange={(e) => setPreferredCrops(e.target.value)}
                      className="input-field"
                      placeholder="e.g. Rice, Wheat, Maize"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="irrigation"
                      checked={irrigationAvailability}
                      onChange={(e) => setIrrigationAvailability(e.target.checked)}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <label htmlFor="irrigation" className="text-sm font-medium text-gray-700 cursor-pointer">
                      Irrigation Available
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="organic"
                      checked={organicFarming}
                      onChange={(e) => setOrganicFarming(e.target.checked)}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <label htmlFor="organic" className="text-sm font-medium text-gray-700 cursor-pointer">
                      Practice Organic Farming
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
