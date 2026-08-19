'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { getGreeting, getCurrentSeason } from '@/lib/utils';
import type { WeatherData, Field } from '@/types';
import { Brain, Cloud, Droplets, Bug, Calendar, BarChart3, MapPin, Sprout, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  const { user, profile, isLoading, refreshProfile } = useAuth();
  const router = useRouter();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
      return;
    }
    if (user) {
      refreshProfile();
      loadData();
    }
  }, [user, isLoading]);

  async function loadData() {
    try {
      const [fieldsData] = await Promise.all([
        api.listFields().catch(() => []),
      ]);
      setFields(fieldsData as Field[]);

      if (profile?.latitude && profile?.longitude) {
        const w = await api.getWeather(profile.latitude, profile.longitude).catch(() => null);
        setWeather(w as WeatherData);
      }
    } catch {}
    setLoading(false);
  }

  if (isLoading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-dark">
            {getGreeting()}, {user.name} 🌱
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-600">
            {profile?.district && (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {profile.state} → {profile.district}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {getCurrentSeason()} Season
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Link href="/recommend" className="stat-card card-hover group">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Get Recommendation</p>
                <p className="stat-value text-lg mt-0">Find Best Crop</p>
              </div>
              <Brain className="w-10 h-10 text-primary-400 group-hover:text-primary-600" />
            </div>
          </Link>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Weather</p>
                <p className="stat-value text-lg mt-0">
                  {weather?.temperature != null ? `${weather.temperature}°C` : 'N/A'}
                </p>
              </div>
              <Cloud className="w-10 h-10 text-blue-400" />
            </div>
            {weather?.description && (
              <p className="text-xs text-gray-500 mt-1 capitalize">{weather.description}</p>
            )}
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Fields</p>
                <p className="stat-value text-lg mt-0">{fields.length}</p>
              </div>
              <Sprout className="w-10 h-10 text-green-400" />
            </div>
            {fields.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                {fields.reduce((sum, f) => sum + f.area, 0).toFixed(1)} acres total
              </p>
            )}
          </div>

          <Link href="/soil-analysis" className="stat-card card-hover group">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">Soil Health</p>
                <p className="stat-value text-lg mt-0">Analyze</p>
              </div>
              <Droplets className="w-10 h-10 text-amber-400 group-hover:text-amber-600" />
            </div>
          </Link>
        </div>

        {weather?.farming_alerts && weather.farming_alerts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-dark mb-3">Farming Alerts</h2>
            <div className="space-y-2">
              {weather.farming_alerts.map((alert, i) => (
                <div key={i} className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
                  {alert}
                </div>
              ))}
            </div>
          </div>
        )}

        <h2 className="text-lg font-semibold text-dark mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { href: '/recommend', label: 'AI Crop Recommendation', icon: Brain, color: 'text-primary-500' },
            { href: '/crop-calendar', label: 'Crop Calendar', icon: Calendar, color: 'text-blue-500' },
            { href: '/weather', label: 'Weather Details', icon: Cloud, color: 'text-cyan-500' },
            { href: '/pest-advisory', label: 'Pest & Disease', icon: Bug, color: 'text-red-500' },
            { href: '/expenses', label: 'Track Expenses', icon: BarChart3, color: 'text-orange-500' },
            { href: '/assistant', label: 'AI Assistant', icon: Sprout, color: 'text-purple-500' },
          ].map((action) => (
            <Link key={action.href} href={action.href} className="card-hover p-4 flex items-center gap-4 group">
              <action.icon className={`w-8 h-8 ${action.color}`} />
              <span className="font-medium text-dark group-hover:text-primary-700">{action.label}</span>
              <ArrowRight className="w-4 h-4 text-gray-400 ml-auto group-hover:text-primary-500" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
