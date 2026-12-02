'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { adminNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { adminApi } from '@/lib/api';
import { ArrowLeft, ShieldCheck, Loader2, AlertCircle, UserCheck } from 'lucide-react';

export default function AdminUserDetailPage() {
  const params = useParams();
  const userId = params?.id || '';

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUser = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getUserById(userId);
      if (res.error || !res.data) {
        throw new Error(res.error?.message || 'User not found');
      }
      setUser(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load user details.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const fullName = user?.profile
    ? `${user.profile.firstName || ''} ${user.profile.lastName || ''}`.trim()
    : user?.email || 'User';

  return (
    <DashboardShell role="ADMIN" navItems={adminNav}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/admin/users" className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Back to User Directory
          </Link>
          {user && (
            <Link href={`/admin/users/${user.id}/manage`}>
              <Button size="sm" className="text-xs">
                <ShieldCheck className="w-4 h-4 mr-1.5" /> Manage Account Status
              </Button>
            </Link>
          )}
        </div>

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : error ? (
          <Card className="p-6 border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </Card>
        ) : user && (
          <div className="space-y-6">
            <Card className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-primary flex items-center justify-center">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-slate-900">{fullName}</h1>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{user.role}</Badge>
                  <Badge variant={user.isActive ? 'success' : 'danger'}>
                    {user.isActive ? 'Active' : 'Suspended'}
                  </Badge>
                  <Badge variant={user.isVerified ? 'primary' : 'warning'}>
                    {user.isVerified ? 'Verified' : 'Unverified'}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border text-xs">
                <div>
                  <p className="text-slate-400">Enrollments</p>
                  <p className="font-bold text-slate-900 text-base">{user._count?.enrollments ?? 0}</p>
                </div>
                <div>
                  <p className="text-slate-400">Authored Courses</p>
                  <p className="font-bold text-slate-900 text-base">{user._count?.coursesAuthored ?? 0}</p>
                </div>
                <div>
                  <p className="text-slate-400">Applications</p>
                  <p className="font-bold text-slate-900 text-base">{user._count?.applications ?? 0}</p>
                </div>
                <div>
                  <p className="text-slate-400">Certificates</p>
                  <p className="font-bold text-slate-900 text-base">{user._count?.certificates ?? 0}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 space-y-2 text-xs text-slate-600">
              <h2 className="text-sm font-bold text-slate-900">Account Metadata</h2>
              <p>User ID: <span className="font-mono text-slate-800">{user.id}</span></p>
              <p>Registered: {user.createdAt ? new Date(user.createdAt).toLocaleString() : 'N/A'}</p>
              <p>Last Updated: {user.updatedAt ? new Date(user.updatedAt).toLocaleString() : 'N/A'}</p>
              {user.profile?.companyName && <p>Company: {user.profile.companyName}</p>}
              {user.profile?.university && <p>University: {user.profile.university}</p>}
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
