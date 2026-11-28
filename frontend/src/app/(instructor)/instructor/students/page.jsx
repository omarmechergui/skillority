'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { coursesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import {
  Users,
  Search,
  ArrowRight,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

const PAGE_LIMIT = 18;

export default function InstructorStudentManagementPage() {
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

  const loadStudents = useCallback(async () => {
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
        setError(res.error.message || 'Failed to load enrolled students');
        setStudents([]);
        return;
      }
      const rawList = Array.isArray(res.data) ? res.data : [];
      const responseMeta = res.raw?.meta;
      setStudents(rawList);
      setMeta({
        total: responseMeta?.total ?? rawList.length,
        page: responseMeta?.page ?? page,
        limit: responseMeta?.limit ?? PAGE_LIMIT,
        totalPages: responseMeta?.totalPages ?? 1,
      });
    } catch (err) {
      setError(err?.message || 'Unexpected error loading enrolled students');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, page, searchQuery]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  return (
    <DashboardShell roleTitle="Instructor Portal" navItems={instructorNav}>
      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Student Management Dashboard
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Monitor active enrollments, course progression percentages, and quiz performance ({meta.total.toLocaleString()} enrollments).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <Link href="/instructor/students/directory">
              <Button className="text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap">
                <Users className="w-4 h-4" />
                Full Student Directory
              </Button>
            </Link>
          </div>
        </div>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={loadStudents} className="text-xs border-rose-300 bg-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </Card>
        )}

        {/* Student Cards */}
        {loading ? (
          <Card className="p-12 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span>Loading enrolled learners...</span>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {!error && students.length === 0 ? (
              <div className="col-span-full">
                <Card className="p-12 text-center text-slate-500 text-xs">
                  No active student enrollments found.
                </Card>
              </div>
            ) : (
              students.map((st) => (
                <Card key={st.enrollmentId} className="p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-border bg-slate-100 flex items-center justify-center shrink-0">
                      {st.avatar ? (
                        <Image
                          src={st.avatar}
                          alt={st.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <span className="text-slate-400 font-bold text-sm">
                          {st.name ? st.name.charAt(0) : 'S'}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 truncate">{st.name}</h3>
                      <p className="text-[11px] text-slate-500 truncate">{st.email}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Badge variant="outline" className="text-[10px] line-clamp-1 max-w-full">
                      {st.courseTitle}
                    </Badge>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-border">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Progress:</span>
                      <span className="font-bold text-slate-900">{st.progressPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${st.progressPercent}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span>Quiz Avg: <strong className="text-emerald-600">{st.quizScoreAvg}</strong></span>
                    <span>Lessons: <strong className="text-slate-800">{st.completedLessonsCount}/{st.totalLessonsCount}</strong></span>
                  </div>

                  <Link href={`/instructor/students/${st.id}`}>
                    <Button variant="outline" className="w-full text-xs font-semibold flex items-center justify-center gap-1">
                      View Student Profile
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </Card>
              ))
            )}
          </div>
        )}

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
              Page {meta.page} of {meta.totalPages} ({meta.total} enrollments)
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
