'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { NewsItem } from '@/types';
import { Newspaper, ExternalLink, Calendar, Tag, Building2, Inbox } from 'lucide-react';

const CATEGORY_STYLES: Record<string, string> = {
  policy: 'bg-blue-100 text-blue-700',
  market: 'bg-green-100 text-green-700',
  weather: 'bg-cyan-100 text-cyan-700',
  technology: 'bg-purple-100 text-purple-700',
  organic: 'bg-emerald-100 text-emerald-700',
  subsidy: 'bg-amber-100 text-amber-700',
  general: 'bg-gray-100 text-gray-700',
  crops: 'bg-orange-100 text-orange-700',
  livestock: 'bg-red-100 text-red-700',
  fisheries: 'bg-blue-100 text-blue-700',
};

export default function AgriNewsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) loadNews();
  }, [user]);

  async function loadNews() {
    try {
      const data = await api.listNews();
      setNews(Array.isArray(data) ? data : (data as any)?.news || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load news');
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
        <h1 className="page-title flex items-center gap-3">
          <Newspaper className="w-7 h-7 text-primary-600" />
          Agricultural News
        </h1>
        <p className="text-gray-500 text-sm mb-6">Stay updated with the latest farming news, policies, and market updates.</p>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : error ? (
          <div className="card p-8 text-center">
            <p className="text-red-600 text-sm mb-2">Error loading news</p>
            <p className="text-gray-500 text-sm">{error}</p>
            <button onClick={loadNews} className="btn-primary mt-4">Retry</button>
          </div>
        ) : news.length === 0 ? (
          <div className="card p-12 text-center">
            <Inbox className="w-16 h-16 text-primary-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-dark mb-2">No News Available</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              There are no agricultural news items available at the moment. News will appear here once added by the administrator or sourced from external feeds.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {news.map((item) => (
              <div key={item.id} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {item.image_url && (
                    <div className="w-full sm:w-40 h-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-dark text-lg leading-snug">{item.title}</h3>
                      {item.source_url && (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-500 hover:text-primary-700 flex-shrink-0"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    {item.summary && (
                      <p className="text-sm text-gray-600 mb-3 leading-relaxed">{item.summary}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      {item.category && (
                        <span className={`px-2 py-0.5 rounded-full font-medium ${CATEGORY_STYLES[item.category] || CATEGORY_STYLES.general}`}>
                          {item.category}
                        </span>
                      )}
                      {item.source_name && (
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" />
                          {item.source_name}
                        </span>
                      )}
                      {item.state && (
                        <span className="flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5" />
                          {item.state}
                        </span>
                      )}
                      {item.published_at && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(item.published_at)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
