'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/layout/Navbar';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { User } from '@/types';
import { Shield, Users, Sprout, FileText, BarChart3, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';

interface DashboardStats {
  total_users?: number;
  total_crops?: number;
  total_recommendations?: number;
  total_fields?: number;
  active_users?: number;
  total_expenses?: number;
  total_harvests?: number;
  total_schemes?: number;
  total_news?: number;
}

type AdminUser = User

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({});
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
    if (!isLoading && user && user.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [user, isLoading]);

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      loadDashboard();
      loadUsers();
    }
  }, [user]);

  async function loadDashboard() {
    try {
      const data = await api.getAdminDashboard();
      setStats(data as DashboardStats);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    }
    setLoadingStats(false);
  }

  async function loadUsers() {
    try {
      const data = await api.listAdminUsers();
      setUsers(Array.isArray(data) ? data : (data as any)?.users || []);
    } catch {}
    setLoadingUsers(false);
  }

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="page-container">
          <div className="card p-12 text-center">
            <AlertCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-dark mb-2">Access Denied</h3>
            <p className="text-sm text-gray-500">You need administrator privileges to access this page.</p>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Users', value: stats.total_users ?? '-', icon: <Users className="w-8 h-8 text-blue-400" /> },
    { label: 'Total Crops', value: stats.total_crops ?? '-', icon: <Sprout className="w-8 h-8 text-green-400" /> },
    { label: 'Recommendations', value: stats.total_recommendations ?? '-', icon: <BarChart3 className="w-8 h-8 text-primary-400" /> },
    { label: 'Total Fields', value: stats.total_fields ?? '-', icon: <FileText className="w-8 h-8 text-amber-400" /> },
    { label: 'Schemes', value: stats.total_schemes ?? '-', icon: <Shield className="w-8 h-8 text-purple-400" /> },
    { label: 'News Items', value: stats.total_news ?? '-', icon: <FileText className="w-8 h-8 text-cyan-400" /> },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="flex items-center gap-3 mb-6">
          <h1 className="page-title flex items-center gap-3 mb-0">
            <ShieldCheck className="w-7 h-7 text-primary-600" />
            Admin Dashboard
          </h1>
          <span className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium">ADMIN</span>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg mb-6">{error}</div>
        )}

        {loadingStats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="stat-card animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-20 mb-2" />
                <div className="h-8 bg-gray-200 rounded w-16" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {statCards.map((stat) => (
              <div key={stat.label} className="stat-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="stat-label">{stat.label}</p>
                    <p className="stat-value">{stat.value}</p>
                  </div>
                  {stat.icon}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="card">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-dark flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-500" />
              User Management
              {!loadingUsers && <span className="text-sm font-normal text-gray-400">({users.length} users)</span>}
            </h2>
          </div>

          {loadingUsers ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">No users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-6 py-3 font-medium text-gray-600">ID</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-600">Name</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-600">Email</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-600">Role</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-600">Status</th>
                    <th className="text-left px-6 py-3 font-medium text-gray-600">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 text-gray-500">#{u.id}</td>
                      <td className="px-6 py-3 font-medium text-dark">{u.name}</td>
                      <td className="px-6 py-3 text-gray-600">{u.email || '-'}</td>
                      <td className="px-6 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          u.role === 'ADMIN'
                            ? 'bg-red-100 text-red-700'
                            : u.role === 'FARMER'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <span className={`w-2 h-2 rounded-full inline-block mr-1.5 ${
                          u.is_active !== false ? 'bg-green-500' : 'bg-red-500'
                        }`} />
                        <span className="text-gray-600">{u.is_active !== false ? 'Active' : 'Inactive'}</span>
                      </td>
                      <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                        {u.created_at ? formatDate(u.created_at) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
