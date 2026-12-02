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
import { ArrowLeft, ShieldAlert, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminManageUserPage() {
  const params = useParams();
  const userId = params?.id || '';

  const [user, setUser] = useState(null);
  const [targetActive, setTargetActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadUser = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getUserById(userId);
      if (res.error || !res.data) throw new Error(res.error?.message || 'User not found');
      setUser(res.data);
      setTargetActive(Boolean(res.data.isActive));
    } catch (err) {
      setError(err.message || 'Failed to load user.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const handleApplyStatus = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await adminApi.updateUserStatus(userId, targetActive);
      if (res.error) throw new Error(res.error.message || 'Failed to update status');
      setUser((prev) => (prev ? { ...prev, isActive: targetActive } : prev));
      setSuccess(
        targetActive
          ? 'User account activated.'
          : 'User account suspended and all active JWT sessions revoked.'
      );
    } catch (err) {
      setError(err.message || 'Could not update user status.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell role="ADMIN" navItems={adminNav}>
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href={`/admin/users/${userId}`}
          className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to User Overview
        </Link>

        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-primary" />
          User Account Governance
        </h1>

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : (
          <Card className="p-6 space-y-5">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {user && (
              <>
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{user.email}</p>
                    <p className="text-xs text-slate-500">Role: {user.role}</p>
                  </div>
                  <Badge variant={user.isActive ? 'success' : 'danger'}>
                    Current: {user.isActive ? 'Active' : 'Suspended'}
                  </Badge>
                </div>

                <form onSubmit={handleApplyStatus} className="space-y-4">
                  <div className="space-y-2">
                    <label className="flex items-center gap-2.5 p-3 rounded-lg border border-border cursor-pointer hover:bg-slate-50">
                      <input
                        type="radio"
                        name="status"
                        checked={targetActive === true}
                        onChange={() => setTargetActive(true)}
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">Active</p>
                        <p className="text-[11px] text-slate-500">Allow normal authentication and platform access.</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-2.5 p-3 rounded-lg border border-rose-200 cursor-pointer hover:bg-rose-50/40">
                      <input
                        type="radio"
                        name="status"
                        checked={targetActive === false}
                        onChange={() => setTargetActive(false)}
                      />
                      <div>
                        <p className="text-xs font-bold text-rose-900">Suspend Account</p>
                        <p className="text-[11px] text-rose-600">
                          Immediately blocks login and increments tokenVersion to revoke all active JWT sessions.
                        </p>
                      </div>
                    </label>
                  </div>

                  <Button type="submit" disabled={saving} className="text-xs">
                    {saving ? 'Applying...' : 'Apply Status Modification'}
                  </Button>
                </form>
              </>
            )}
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
