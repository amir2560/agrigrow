'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { Recommendation } from '@/types';
import { History, ChevronRight, Calendar, Leaf } from 'lucide-react';

export default function HistoryPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) loadRecommendations();
  }, [user]);

  async function loadRecommendations() {
    try {
      const data = await api.listRecommendations();
      const list = Array.isArray(data) ? data : (data as any).results || [];
      setRecommendations(list as Recommendation[]);
    } catch (err: any) {
      setError(err.message || 'Failed to load history');
    }
    setLoading(false);
  }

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
        <div className="flex items-center gap-3 mb-6">
          <History className="w-8 h-8 text-primary-500" />
          <h1 className="page-title mb-0">Recommendation History</h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : error ? (
          <div className="card p-12 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button onClick={() => { setError(''); setLoading(true); loadRecommendations(); }} className="btn-primary">
              Retry
            </button>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="card p-12 text-center">
            <Leaf className="w-12 h-12 text-primary-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-dark mb-1">No recommendations yet</h3>
            <p className="text-sm text-gray-500 mb-4">Get your first crop recommendation to see it here.</p>
            <Link href="/recommend" className="btn-primary inline-flex items-center gap-2">
              <Leaf className="w-4 h-4" /> Get Recommendation
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <Link
                key={rec.id}
                href={`/recommend/results?id=${rec.id}`}
                className="card p-5 hover:shadow-md hover:border-primary-200 transition-all block"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                      <History className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(rec.created_at)}
                      </div>
                      {rec.season && (
                        <span className="inline-block mt-1 px-2 py-0.5 bg-primary-50 text-primary-700 rounded text-xs font-medium">
                          {rec.season}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 sm:ml-6">
                    <div className="flex flex-wrap gap-2">
                      {rec.recommendations.slice(0, 3).map((item) => (
                        <div
                          key={item.rank}
                          className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5"
                        >
                          <span className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                            item.rank === 1 ? 'bg-yellow-100 text-yellow-700' :
                            item.rank === 2 ? 'bg-gray-200 text-gray-600' :
                            'bg-orange-100 text-orange-600'
                          }`}>
                            {item.rank}
                          </span>
                          <span className="text-sm font-medium text-gray-700">{item.crop_name}</span>
                          <span className="text-xs text-gray-400">{item.suitability_score}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-gray-300 shrink-0 hidden sm:block" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
