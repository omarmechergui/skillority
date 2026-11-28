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
  Users,
  BookOpen,
  FileCheck,
  ArrowRight,
  Coins,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, reviewsRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getCourseReviews(),
      ]);

      if (statsRes.error) {
        setError(statsRes.error.message || 'Failed to load platform statistics');
        return;
      }
      if (reviewsRes.error) {
        setError(reviewsRes.error.message || 'Failed to load course review queue');
        return;
      }

      setStats(statsRes.data || null);
      const rawReviews = Array.isArray(reviewsRes.data) ? reviewsRes.data : [];
      setReviews(
        rawReviews.map((c) => {
          const prof = c.instructor?.profile;
          const instrName = prof
            ? `${prof.firstName || ''} ${prof.lastName || ''}`.trim()
            : '';
          return {
            id: c.id,
            title: c.title,
            category: c.category || 'General',
            status: c.status,
            instructor: instrName || c.instructor?.email || 'Instructor',
            submittedDate: c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : 'Recently',
          };
        })
      );
    } catch (err) {
      setError(err?.message || 'Unexpected error while loading admin overview');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const usersCount = stats?.users?.total ?? 0;
  const studentsCount = stats?.users?.students ?? 0;
  const instructorsCount = stats?.users?.instructors ?? 0;
  const companiesCount = stats?.users?.companies ?? 0;
  const pendingReviewsCount = stats?.courses?.pendingReview ?? 0;
  const totalCoursesCount = stats?.courses?.total ?? 0;
  const publishedCoursesCount = stats?.courses?.published ?? 0;
  const totalEnrollmentsCount = stats?.enrollments?.total ?? 0;
  const circulatingCoins = stats?.economy?.circulatingCoins ?? 0;
  const totalWallets = stats?.economy?.totalWallets ?? 0;
  const recentCourses = Array.isArray(stats?.recentCourses) ? stats.recentCourses : [];

  return (
    <DashboardShell roleTitle="Platform Admin" navItems={adminNav}>
      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">Superadmin Control Center</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Admin Platform Overview
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Platform governance, course accreditation reviews, user moderation, and economy audits.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/admin/courses/reviews">
              <Button className="text-xs font-semibold flex items-center gap-1.5">
                <FileCheck className="w-4 h-4" />
                Review Courses ({loading ? '...' : pendingReviewsCount})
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
            <Button variant="outline" size="sm" onClick={loadDashboard} className="text-xs border-rose-300 bg-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </Card>
        )}

        {loading ? (
          <Card className="p-12 flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="text-xs">Loading live platform statistics...</span>
          </Card>
        ) : !error && stats && (
          <>
            {/* Top Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-primary rounded-xl">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase">Total Users</p>
                  <p className="text-2xl font-extrabold text-slate-900">{usersCount.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-400">
                    {studentsCount} Stu · {instructorsCount} Inst · {companiesCount} Co
                  </p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                  <FileCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase">Pending Reviews</p>
                  <p className="text-2xl font-extrabold text-slate-900">{pendingReviewsCount.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-400">Awaiting accreditation</p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase">Courses & Enrollments</p>
                  <p className="text-2xl font-extrabold text-slate-900">{totalCoursesCount.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-400">
                    {publishedCoursesCount} published · {totalEnrollmentsCount.toLocaleString()} enrolls
                  </p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                  <Coins className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase">Circulating Coins</p>
                  <p className="text-2xl font-extrabold text-slate-900">{circulatingCoins.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-400">Across {totalWallets.toLocaleString()} wallets</p>
                </div>
              </Card>
            </div>

            {/* Course Approval Queue & Recent Curriculum Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">Pending Course Accreditations</h2>
                  <Link href="/admin/courses/reviews" className="text-xs text-primary font-semibold hover:underline">
                    Review Queue ({reviews.length})
                  </Link>
                </div>

                <div className="space-y-3">
                  {reviews.length === 0 ? (
                    <Card className="p-8 text-center text-slate-500 text-xs">
                      No pending course accreditations in the queue.
                    </Card>
                  ) : (
                    reviews.slice(0, 6).map((rev) => (
                      <Card key={rev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="warning" className="text-[10px]">{rev.status}</Badge>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-xs text-slate-500">{rev.category}</span>
                          </div>
                          <h3 className="font-bold text-slate-900 text-sm leading-snug">{rev.title}</h3>
                          <p className="text-xs text-slate-500">Instructor: {rev.instructor} · Submitted {rev.submittedDate}</p>
                        </div>

                        <Link href={`/admin/courses/reviews/${rev.id}`}>
                          <Button variant="outline" className="text-xs font-semibold flex items-center gap-1">
                            Inspect Syllabus
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </Card>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">Recent Course Updates</h2>
                  <Link href="/admin/users" className="text-xs text-primary font-semibold hover:underline">
                    User Directory
                  </Link>
                </div>

                <div className="space-y-3">
                  {recentCourses.length === 0 ? (
                    <Card className="p-8 text-center text-slate-500 text-xs">
                      No recent course activity recorded.
                    </Card>
                  ) : (
                    recentCourses.map((act) => {
                      const prof = act.instructor?.profile;
                      const instr = prof ? `${prof.firstName || ''} ${prof.lastName || ''}`.trim() : '';
                      return (
                        <Card key={act.id} className="p-4 space-y-1">
                          <div className="flex items-center justify-between text-[11px] gap-2">
                            <Badge variant={act.status === 'PUBLISHED' ? 'success' : act.status === 'PENDING_REVIEW' ? 'warning' : 'outline'} className="text-[10px]">
                              {act.status}
                            </Badge>
                            <span className="text-slate-400">{new Date(act.updatedAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-slate-800 font-semibold line-clamp-1">{act.title}</p>
                          <p className="text-[11px] text-slate-500">
                            {instr || act.instructor?.email || 'Instructor'} · {act.category}
                          </p>
                        </Card>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
