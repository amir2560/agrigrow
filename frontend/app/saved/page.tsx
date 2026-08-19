'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { SavedItem } from '@/types';
import { Bookmark, Trash2, Loader2, Inbox, FileText, Sprout, Lightbulb, Calendar } from 'lucide-react';

const TYPE_CONFIG: Record<string, { label: string; icon: React.ReactNode; bg: string; color: string }> = {
  recommendation: { label: 'Recommendations', icon: <Lightbulb className="w-4 h-4" />, bg: 'bg-amber-100', color: 'text-amber-700' },
  crop: { label: 'Crops', icon: <Sprout className="w-4 h-4" />, bg: 'bg-green-100', color: 'text-green-700' },
  scheme: { label: 'Schemes', icon: <FileText className="w-4 h-4" />, bg: 'bg-blue-100', color: 'text-blue-700' },
  news: { label: 'News', icon: <Calendar className="w-4 h-4" />, bg: 'bg-purple-100', color: 'text-purple-700' },
  other: { label: 'Other', icon: <Bookmark className="w-4 h-4" />, bg: 'bg-gray-100', color: 'text-gray-700' },
};

export default function SavedPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user) loadSavedItems();
  }, [user]);

  async function loadSavedItems() {
    try {
      const data = await api.listSavedItems();
      setItems(Array.isArray(data) ? data : (data as any)?.items || (data as any)?.saved_items || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load saved items');
    }
    setLoading(false);
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Remove this saved item?')) return;
    setDeletingId(id);
    try {
      await api.deleteSavedItem(id);
      setItems(items.filter((item) => item.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete item');
    } finally {
      setDeletingId(null);
    }
  };

  const grouped: Record<string, SavedItem[]> = {};
  items.forEach((item) => {
    const type = item.item_type || 'other';
    if (!grouped[type]) grouped[type] = [];
    grouped[type].push(item);
  });

  const typeOrder = ['recommendation', 'crop', 'scheme', 'news'];
  const sortedTypes = typeOrder.filter((t) => grouped[t]?.length);
  Object.keys(grouped).forEach((t) => {
    if (!sortedTypes.includes(t)) sortedTypes.push(t);
  });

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
          <Bookmark className="w-7 h-7 text-primary-600" />
          Saved Items
        </h1>
        <p className="text-gray-500 text-sm mb-6">Your bookmarked recommendations, crops, and resources.</p>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : error ? (
          <div className="card p-8 text-center">
            <p className="text-red-600 text-sm mb-2">{error}</p>
            <button onClick={loadSavedItems} className="btn-primary">Retry</button>
          </div>
        ) : items.length === 0 ? (
          <div className="card p-12 text-center">
            <Inbox className="w-16 h-16 text-primary-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-dark mb-2">No Saved Items</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              You haven't saved anything yet. Browse crops, recommendations, and schemes to save items for quick access.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {sortedTypes.map((type) => {
              const config = TYPE_CONFIG[type] || TYPE_CONFIG.other;
              return (
                <div key={type}>
                  <h2 className="text-lg font-semibold text-dark mb-3 flex items-center gap-2">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${config.bg} ${config.color}`}>
                      {config.icon}
                    </span>
                    {config.label}
                    <span className="text-sm font-normal text-gray-400">({grouped[type].length})</span>
                  </h2>
                  <div className="space-y-2">
                    {grouped[type].map((item) => (
                      <div
                        key={item.id}
                        className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
                      >
                        <span className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.bg} ${config.color} flex-shrink-0`}>
                          {config.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-dark text-sm truncate">
                            {item.title || `Saved ${config.label} #${item.id}`}
                          </h4>
                          {item.notes && (
                            <p className="text-xs text-gray-500 truncate mt-0.5">{item.notes}</p>
                          )}
                          {item.item_data && typeof item.item_data === 'object' && item.item_data.crop_name && (
                            <p className="text-xs text-gray-500 truncate mt-0.5">
                              Crop: {item.item_data.crop_name}
                              {item.item_data.score && ` | Score: ${item.item_data.score}`}
                            </p>
                          )}
                          <p className="text-[10px] text-gray-400 mt-1">
                            Saved on {formatDate(item.created_at)}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                          title="Remove"
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
