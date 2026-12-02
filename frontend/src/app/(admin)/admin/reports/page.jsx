'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardShell from '@/components/layout/DashboardShell';
import { adminNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { adminApi } from '@/lib/api';
import { BarChart3, RefreshCw, Loader2, AlertCircle } from 'lucide-react';

export default function AdminReportsAnalyticsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getReports();
      if (res.error) throw new Error(res.error.message || 'Failed to load reports');
      setReport(res.data);
    } catch (err) {
      setError(err.message || 'Could not load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return (
    <DashboardShell role="ADMIN" navItems={adminNav}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-primary" />
              Reports & Analytics
            </h1>
            <p className="text-sm text-slate-500 mt-1">Live multi-domain metrics across Users, Learning, Careers, and Coin Economy.</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadReports} className="text-xs">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh Data
          </Button>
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
        ) : report && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">User Growth & Personas</h2>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Total Users</p><p className="text-xl font-bold">{report.users?.total ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Students</p><p className="text-xl font-bold">{report.users?.students ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Instructors</p><p className="text-xl font-bold">{report.users?.instructors ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Companies</p><p className="text-xl font-bold">{report.users?.companies ?? 0}</p></div>
              </div>
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Curriculum Lifecycle</h2>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Total Courses</p><p className="text-xl font-bold">{report.courses?.total ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Published</p><p className="text-xl font-bold text-emerald-700">{report.courses?.published ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Approved</p><p className="text-xl font-bold text-blue-700">{report.courses?.approved ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Pending Review</p><p className="text-xl font-bold text-amber-700">{report.courses?.pendingReview ?? 0}</p></div>
              </div>
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Learning & Credentials</h2>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Enrollments</p><p className="text-xl font-bold">{report.enrollments?.total ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Certificates</p><p className="text-xl font-bold">{report.learning?.totalCertificates ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Community Posts</p><p className="text-xl font-bold">{report.learning?.totalCommunityPosts ?? 0}</p></div>
              </div>
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Careers & Coin Economy</h2>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Opportunities</p><p className="text-xl font-bold">{report.careers?.totalOpportunities ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Applications</p><p className="text-xl font-bold">{report.careers?.totalApplications ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Circulating Coins</p><p className="text-xl font-bold text-amber-700">{report.economy?.circulatingCoins ?? 0}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="text-slate-500">Coin Transactions</p><p className="text-xl font-bold">{report.economy?.totalTransactions ?? 0}</p></div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
