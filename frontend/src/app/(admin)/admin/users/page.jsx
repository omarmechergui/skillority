'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { adminNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { adminApi } from '@/lib/api';
import {
  Search,
  Eye,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

const PAGE_LIMIT = 20;

export default function UserManagementDirectoryPage() {
  const [users, setUsers] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: PAGE_LIMIT, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: PAGE_LIMIT };
      if (roleFilter !== 'ALL') params.role = roleFilter;
      if (searchQuery) params.search = searchQuery;

      const res = await adminApi.getUsers(params);
      if (res.error) {
        setError(res.error.message || 'Failed to load user directory');
        setUsers([]);
        return;
      }

      const rawUsers = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.users)
        ? res.data.users
        : [];
      const responseMeta = res.raw?.meta;

      const mapped = rawUsers.map((u) => {
        const prof = u.profile;
        const fullName = prof
          ? `${prof.firstName || ''} ${prof.lastName || ''}`.trim()
          : `${u.firstName || ''} ${u.lastName || ''}`.trim();
        const extra =
          prof?.companyName ||
          prof?.university ||
          (Array.isArray(prof?.expertise) && prof.expertise.length > 0 ? prof.expertise.slice(0, 2).join(', ') : '');
        return {
          id: u.id,
          name: fullName || u.email,
          email: u.email,
          role: u.role,
          status: u.isActive ? 'ACTIVE' : 'SUSPENDED',
          verified: Boolean(u.isVerified),
          joinedDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—',
          subtitle: extra,
        };
      });

      setUsers(mapped);
      setMeta({
        total: responseMeta?.total ?? mapped.length,
        page: responseMeta?.page ?? page,
        limit: responseMeta?.limit ?? PAGE_LIMIT,
        totalPages: responseMeta?.totalPages ?? 1,
      });
    } catch (err) {
      setError(err?.message || 'Unexpected error loading users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, searchQuery]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = (role) => {
    setRoleFilter(role);
    setPage(1);
  };

  return (
    <DashboardShell roleTitle="Platform Admin" navItems={adminNav}>
      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              User Management Directory
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Audit user accounts across student, recruiter, instructor, and admin roles ({meta.total.toLocaleString()} matching accounts).
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-xs">
            {['ALL', 'STUDENT', 'COMPANY', 'INSTRUCTOR', 'ADMIN'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleChange(r)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors border ${
                  roleFilter === r
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-border hover:bg-slate-50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500">
            Page {meta.page} of {Math.max(1, meta.totalPages)} · {meta.total.toLocaleString()} users
          </span>
        </div>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={loadUsers} className="text-xs border-rose-300 bg-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </Card>
        )}

        {/* User List */}
        <div className="space-y-3">
          {loading ? (
            <Card className="p-10 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span>Loading users...</span>
            </Card>
          ) : !error && users.length === 0 ? (
            <Card className="p-8 text-center text-slate-500 text-xs">
              No users found matching the selected filter.
            </Card>
          ) : (
            users.map((u) => (
              <Card key={u.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900">{u.name}</h3>
                    <Badge variant="primary" className="text-[10px]">{u.role}</Badge>
                    <Badge variant={u.status === 'ACTIVE' ? 'success' : 'danger'} className="text-[10px]">
                      {u.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500">{u.email} · Joined {u.joinedDate}</p>
                  {u.subtitle && <p className="text-[11px] text-slate-400">{u.subtitle}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/admin/users/${u.id}`}>
                    <Button variant="outline" className="text-xs font-semibold flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      Inspect Details
                    </Button>
                  </Link>
                  <Link href={`/admin/users/${u.id}/manage`}>
                    <Button variant="outline" className="text-xs font-semibold text-rose-600 border-rose-200 hover:bg-rose-50">
                      Moderation
                    </Button>
                  </Link>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Pagination Controls */}
        {!loading && meta.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="text-xs flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>
            <span className="text-xs text-slate-600 font-medium">
              Page {meta.page} of {meta.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              className="text-xs flex items-center gap-1"
            >
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
