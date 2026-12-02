'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { adminNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { adminApi } from '@/lib/api';
import { ShieldCheck, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export default function AdminActivityDashboardPage() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [logsRes, statsRes] = await Promise.all([
        adminApi.getActivityLogs({ limit: 15 }),
        adminApi.getStats(),
      ]);
      setLogs(Array.isArray(logsRes.data) ? logsRes.data : []);
      setStats(statsRes.data || null);
    } catch (err) {
      setError(err.message || 'Failed to load platform activity.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <DashboardShell role="ADMIN" navItems={adminNav}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-primary" />
              Platform Activity Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-1">Real-time administrative audit events and platform status.</p>
          </div>
          <Link href="/admin/activity/log">
            <Button variant="outline" size="sm" className="text-xs">
              Full Audit Log <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </Card>
        )}

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : (
          <>
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4">
                  <p className="text-xs text-slate-500">Total Users</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.users?.total ?? 0}</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-slate-500">Published Courses</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.courses?.published ?? 0}</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-slate-500">Pending Reviews</p>
                  <p className="text-2xl font-bold text-amber-600">{stats.courses?.pendingReview ?? 0}</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-slate-500">Wallet Transactions</p>
                  <p className="text-2xl font-bold text-slate-900">{stats.economy?.totalTransactions ?? 0}</p>
                </Card>
              </div>
            )}

            <Card className="p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900">Recent Audit Events</h2>
              {logs.length === 0 ? (
                <p className="text-xs text-slate-500">No administrative audit events recorded yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {logs.map((log) => (
                    <div key={log.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{log.action}</p>
                        <p className="text-slate-500">
                          {log.category} · Target: {log.targetType || 'N/A'} ({log.targetId || '—'})
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant="success" className="text-[10px]">{log.status}</Badge>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
