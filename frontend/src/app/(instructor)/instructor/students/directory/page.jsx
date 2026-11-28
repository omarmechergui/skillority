'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { coursesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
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

export default function InstructorStudentDirectoryPage() {
  const { user, loading: authLoading } = useAuth();
  const [students, setStudents] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: PAGE_LIMIT, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const loadDirectory = useCallback(async () => {
    if (authLoading) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: PAGE_LIMIT };
      if (searchQuery) params.search = searchQuery;
      const res = await coursesApi.getInstructorStudents(params);
      if (res.error) {
        setError(res.error.message || 'Failed to load student directory');
        setStudents([]);
        return;
      }
      const list = Array.isArray(res.data) ? res.data : [];
      const responseMeta = res.raw?.meta;
      setStudents(list);
      setMeta({
        total: responseMeta?.total ?? list.length,
        page: responseMeta?.page ?? page,
        limit: responseMeta?.limit ?? PAGE_LIMIT,
        totalPages: responseMeta?.totalPages ?? 1,
      });
    } catch (err) {
      setError(err?.message || 'Unexpected error loading directory');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, page, searchQuery]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  return (
    <DashboardShell roleTitle="Instructor Portal" navItems={instructorNav}>
      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Student Directory
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Directory of students enrolled across your authored courses ({meta.total.toLocaleString()} records).
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={loadDirectory} className="text-xs border-rose-300 bg-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </Card>
        )}

        <div className="space-y-3">
          {loading ? (
            <Card className="p-10 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span>Loading student directory...</span>
            </Card>
          ) : !error && students.length === 0 ? (
            <Card className="p-8 text-center text-slate-500 text-xs">
              No students found in your author directory.
            </Card>
          ) : (
            students.map((st) => (
              <Card key={st.enrollmentId} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden border border-border shrink-0 bg-slate-100 flex items-center justify-center">
                    {st.avatar ? (
                      <Image
                        src={st.avatar}
                        alt={st.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <span className="text-slate-400 font-bold text-xs">
                        {st.name ? st.name.charAt(0) : 'S'}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{st.name}</h3>
                    <p className="text-xs text-slate-500">{st.courseTitle} · {st.email}</p>
                    <p className="text-[11px] text-slate-400">
                      Updated {st.updatedAt ? new Date(st.updatedAt).toLocaleDateString() : '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5 sm:text-right">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{st.progressPercent}% Completed</div>
                    <div className="text-[10px] text-slate-400">{st.completedLessonsCount} of {st.totalLessonsCount} Lessons</div>
                  </div>

                  <Link href={`/instructor/students/${st.id}`}>
                    <Button variant="outline" className="text-xs font-semibold flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      Inspect
                    </Button>
                  </Link>
                </div>
              </Card>
            ))
          )}
        </div>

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
