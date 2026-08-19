'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { Recommendation, RecommendationItem } from '@/types';
import { Loader2, Trophy, Droplets, Clock, Calendar, ChevronRight, ArrowLeft } from 'lucide-react';

function getScoreColor(score: number): string {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-primary-500';
  if (score >= 40) return 'bg-amber-500';
  return 'bg-red-500';
}

function getScoreTextColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-primary-600';
  if (score >= 40) return 'text-amber-600';
  return 'text-red-600';
}

function getRankBadge(rank: number): string {
  if (rank === 1) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
  if (rank === 2) return 'bg-gray-100 text-gray-600 border-gray-300';
  if (rank === 3) return 'bg-orange-50 text-orange-600 border-orange-300';
  return 'bg-primary-50 text-primary-600 border-primary-200';
}

function ResultsContent() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user && id) {
      loadRecommendation();
    }
  }, [user, id]);

  async function loadRecommendation() {
    try {
      const data = await api.getRecommendation(parseInt(id!));
      setRecommendation(data as Recommendation);
    } catch (err: any) {
      setError(err.message || 'Failed to load recommendation');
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

  if (!id) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="page-container text-center py-20">
          <p className="text-gray-500 mb-4">No recommendation ID provided.</p>
          <Link href="/recommend" className="btn-primary">Create New Recommendation</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="flex items-center gap-3 mb-2">
          <Link href="/recommend" className="text-gray-400 hover:text-primary-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="page-title mb-0">Recommendation Results</h1>
        </div>

        {recommendation && (
          <div className="flex flex-wrap items-center gap-3 mb-6 text-sm text-gray-500">
            {recommendation.season && (
              <span className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full font-medium">
                {recommendation.season} Season
              </span>
            )}
            <span>{formatDate(recommendation.created_at)}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full mb-3" />
            <p className="text-sm text-gray-500">Loading recommendation...</p>
          </div>
        ) : error ? (
          <div className="card p-12 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Link href="/recommend" className="btn-primary">Try Again</Link>
          </div>
        ) : recommendation && recommendation.recommendations.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500 mb-4">No recommendations found for this query.</p>
            <Link href="/recommend" className="btn-primary">Create New Recommendation</Link>
          </div>
        ) : recommendation ? (
          <div className="space-y-4">
            {recommendation.recommendations.slice(0, 5).map((item) => (
              <div key={item.rank} className="card p-5 sm:p-6 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex items-center gap-3 sm:w-48 shrink-0">
                    <span className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold ${getRankBadge(item.rank)}`}>
                      {item.rank === 1 ? <Trophy className="w-5 h-5" /> : `#${item.rank}`}
                    </span>
                    <div>
                      <h3 className="font-semibold text-dark text-lg leading-tight">{item.crop_name}</h3>
                      {item.crop_slug && (
                        <Link
                          href={`/crops/${item.crop_slug}`}
                          className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1 mt-0.5"
                        >
                          View details <ChevronRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-gray-500">Suitability Score</span>
                          <span className={`text-sm font-bold ${getScoreTextColor(item.suitability_score)}`}>
                            {item.suitability_score}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${getScoreColor(item.suitability_score)}`}
                            style={{ width: `${item.suitability_score}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 mb-3 text-xs text-gray-600">
                      {item.water_requirement && (
                        <span className="flex items-center gap-1">
                          <Droplets className="w-3.5 h-3.5 text-blue-400" />
                          {item.water_requirement}
                        </span>
                      )}
                      {item.growing_duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          {item.growing_duration} days
                        </span>
                      )}
                      {item.expected_season && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-green-400" />
                          {item.expected_season}
                        </span>
                      )}
                    </div>

                    {item.explanation && item.explanation.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {item.explanation.map((exp, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs">
                            <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                              exp.status === 'good' ? 'bg-green-400' :
                              exp.status === 'moderate' ? 'bg-amber-400' : 'bg-red-400'
                            }`} />
                            <span className="text-gray-600">
                              <span className="font-medium text-gray-700">{exp.factor}:</span>{' '}
                              {exp.detail}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {recommendation && recommendation.recommendations.length > 0 && (
          <div className="mt-6 text-center">
            <Link href="/recommend" className="btn-secondary inline-flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> New Recommendation
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RecommendResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    }>
      <ResultsContent />
    </Suspense>
  );
}
