'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { adminNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { adminApi } from '@/lib/api';
import { ArrowLeft, Search, Loader2, AlertCircle } from 'lucide-react';

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getActivityLogs({ category, search: search.trim(), limit: 50 });
      setLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <DashboardShell role="ADMIN" navItems={adminNav}>
      <div className="max-w-6xl mx-auto space-y-6">
        <Link href="/admin/activity" className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Activity Dashboard
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">Platform Audit Log</h1>

        <Card className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search action, target type, or target ID..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-lg"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs border border-border rounded-lg"
          >
            <option value="ALL">All Categories</option>
            <option value="USER_GOVERNANCE">User Governance</option>
            <option value="COURSE_MODERATION">Course Moderation</option>
            <option value="GOVERNANCE">General Governance</option>
          </select>
        </Card>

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
        ) : logs.length === 0 ? (
          <Card className="p-8 text-center text-xs text-slate-500">No matching audit events found.</Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-border text-slate-500">
                <tr>
                  <th className="p-3">Action</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Actor Role</th>
                  <th className="p-3">Target</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-3 font-semibold text-slate-900">{log.action}</td>
                    <td className="p-3 text-slate-600">{log.category}</td>
                    <td className="p-3 text-slate-600">{log.actorRole || 'SYSTEM'}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-500">
                      {log.targetType}: {log.targetId || '—'}
                    </td>
                    <td className="p-3"><Badge variant="success" className="text-[10px]">{log.status}</Badge></td>
                    <td className="p-3 text-slate-500">{log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
