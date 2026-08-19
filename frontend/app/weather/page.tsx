'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import type { WeatherData } from '@/types';
import { Cloud, Droplets, Wind, Thermometer, AlertTriangle, MapPin, RefreshCw, CloudRain, Eye } from 'lucide-react';

export default function WeatherPage() {
  const { user, profile, isLoading } = useAuth();
  const router = useRouter();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
      return;
    }
    if (user && profile) {
      loadWeather();
    } else if (user && !isLoading) {
      setLoading(false);
    }
  }, [user, profile, isLoading]);

  async function loadWeather() {
    if (!profile?.latitude || !profile?.longitude) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.getWeather(profile.latitude, profile.longitude);
      setWeather(data as WeatherData);
    } catch (err: any) {
      setError(err.message || 'Failed to load weather data');
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    if (!profile?.latitude || !profile?.longitude) return;
    setRefreshing(true);
    try {
      const data = await api.getWeather(profile.latitude, profile.longitude);
      setWeather(data as WeatherData);
    } catch (err: any) {
      setError(err.message || 'Failed to refresh weather data');
    } finally {
      setRefreshing(false);
    }
  }

  if (isLoading) {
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

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="page-title">Weather</h1>
            {profile?.latitude && profile?.longitude && (
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                Your location: {profile.latitude.toFixed(2)}°N, {profile.longitude.toFixed(2)}°E
              </p>
            )}
          </div>
          {profile?.latitude && profile?.longitude && (
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="btn-secondary flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : !profile?.latitude || !profile?.longitude ? (
          <div className="card p-8 text-center max-w-lg mx-auto">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-dark mb-2">Location Not Set</h2>
            <p className="text-gray-500 mb-6">
              Please set your latitude and longitude in your profile to view weather information for your farm.
            </p>
            <Link href="/profile" className="btn-primary inline-flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Set Location in Profile
            </Link>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>
        ) : weather ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="stat-card">
                <p className="stat-label">Temperature</p>
                <p className="stat-value">
                  {weather.temperature != null ? `${weather.temperature}°C` : 'N/A'}
                </p>
                {weather.feels_like != null && (
                  <p className="text-xs text-gray-400 mt-1">Feels like {weather.feels_like}°C</p>
                )}
              </div>
              <div className="stat-card">
                <p className="stat-label">Humidity</p>
                <p className="stat-value">
                  {weather.humidity != null ? `${weather.humidity}%` : 'N/A'}
                </p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Wind Speed</p>
                <p className="stat-value">
                  {weather.wind_speed != null ? `${weather.wind_speed} km/h` : 'N/A'}
                </p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Rainfall</p>
                <p className="stat-value">
                  {weather.rainfall != null ? `${weather.rainfall} mm` : 'N/A'}
                </p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Pressure</p>
                <p className="stat-value">
                  {weather.pressure != null ? `${weather.pressure} hPa` : 'N/A'}
                </p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Visibility</p>
                <p className="stat-value">
                  {weather.visibility != null ? `${weather.visibility} km` : 'N/A'}
                </p>
              </div>
            </div>

            {weather.description && (
              <div className="card p-6">
                <div className="flex items-center gap-3">
                  <Cloud className="w-8 h-8 text-blue-400" />
                  <div>
                    <h2 className="text-lg font-semibold text-dark capitalize">{weather.description}</h2>
                    <p className="text-sm text-gray-500">Current weather condition</p>
                  </div>
                </div>
              </div>
            )}

            {weather.forecast && weather.forecast.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-dark mb-4">Forecast</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {weather.forecast.map((item, i) => (
                    <div key={i} className="card p-4">
                      <p className="text-sm font-medium text-dark mb-3">{item.time}</p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Thermometer className="w-4 h-4 text-red-400" />
                          <span>{item.temp}°C</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Droplets className="w-4 h-4 text-blue-400" />
                          <span>{item.humidity}%</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CloudRain className="w-4 h-4 text-cyan-400" />
                          <span>{item.rain} mm</span>
                        </div>
                        {item.description && (
                          <p className="text-xs text-gray-400 capitalize mt-1">{item.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {weather.farming_alerts && weather.farming_alerts.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Farming Alerts
                </h2>
                <div className="space-y-2">
                  {weather.farming_alerts.map((alert, i) => (
                    <div key={i} className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-500" />
                      {alert}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {weather.last_updated && (
              <p className="text-xs text-gray-400 text-right">
                Last updated: {new Date(weather.last_updated).toLocaleString('en-IN')}
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
