'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { INDIAN_STATES } from '@/lib/utils';
import type { Scheme } from '@/types';
import { Landmark, ExternalLink, CheckCircle2, FileText, Loader2, Inbox, MapPin, Users } from 'lucide-react';

export default function SchemesPage() {
  const { user, profile, isLoading } = useAuth();
  const router = useRouter();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterState, setFilterState] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) {
      if (profile?.state) setFilterState(profile.state);
      loadSchemes();
    }
  }, [user, profile]);

  async function loadSchemes(state?: string) {
    setLoading(true);
    setError('');
    try {
      const data = await api.listSchemes(state || filterState || undefined);
      setSchemes(Array.isArray(data) ? data : (data as any)?.schemes || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load schemes');
    }
    setLoading(false);
  }

  const handleFilterChange = (state: string) => {
    setFilterState(state);
    loadSchemes(state);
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
        <h1 className="page-title flex items-center gap-3">
          <Landmark className="w-7 h-7 text-primary-600" />
          Government Schemes
        </h1>
        <p className="text-gray-500 text-sm mb-6">
          Explore government schemes and subsidies available for farmers across India.
        </p>

        <div className="card p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              <label className="text-sm font-medium text-gray-700">Filter by State:</label>
            </div>
            <select
              value={filterState}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="input-field max-w-xs"
            >
              <option value="">All India</option>
              {INDIAN_STATES.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : error ? (
          <div className="card p-8 text-center">
            <p className="text-red-600 text-sm mb-2">Error loading schemes</p>
            <p className="text-gray-500 text-sm">{error}</p>
            <button onClick={() => loadSchemes()} className="btn-primary mt-4">Retry</button>
          </div>
        ) : schemes.length === 0 ? (
          <div className="card p-12 text-center">
            <Inbox className="w-16 h-16 text-primary-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-dark mb-2">No Schemes Found</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              {filterState
                ? `No schemes found for ${filterState}. Try selecting "All India" to see all available schemes.`
                : 'No government schemes are currently listed. Schemes will appear here once added by the administrator.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {schemes.map((scheme) => {
              const isExpanded = expandedId === scheme.id;
              return (
                <div key={scheme.id} className="card p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-semibold text-dark text-lg leading-snug">{scheme.name}</h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        {scheme.state && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                            {scheme.state}
                          </span>
                        )}
                        {scheme.farmer_category && (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {scheme.farmer_category}
                          </span>
                        )}
                        {scheme.crop_type && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                            {scheme.crop_type}
                          </span>
                        )}
                      </div>
                    </div>
                    {scheme.official_source && (
                      <a
                        href={scheme.official_source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-500 hover:text-primary-700 flex-shrink-0"
                        title="Official Source"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  {scheme.description && (
                    <p className="text-sm text-gray-600 mb-3 leading-relaxed">{scheme.description}</p>
                  )}

                  <div className="space-y-2">
                    {scheme.eligibility && (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-medium text-gray-500">Eligibility</p>
                          <p className="text-sm text-gray-700">{scheme.eligibility}</p>
                        </div>
                      </div>
                    )}
                    {scheme.benefits && (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-medium text-gray-500">Benefits</p>
                          <p className="text-sm text-gray-700">{scheme.benefits}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {isExpanded && scheme.how_to_apply && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-medium text-gray-500">How to Apply</p>
                          <p className="text-sm text-gray-700">{scheme.how_to_apply}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setExpandedId(isExpanded ? null : scheme.id)}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium mt-3"
                  >
                    {isExpanded ? 'Show less' : 'Show more'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
