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
  BookOpen,
  Users,
  Award,
  CheckCircle2,
  Plus,
  ArrowRight,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

function getStatusVariant(status) {
  if (status === 'PUBLISHED') return 'success';
  if (status === 'APPROVED') return 'primary';
  if (status === 'PENDING_REVIEW') return 'warning';
  if (status === 'REJECTED') return 'danger';
  return 'outline';
}

export default function InstructorDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const displayName = user?.profile
    ? `${user.profile.firstName || ''} ${user.profile.lastName || ''}`.trim() || user.email
    : user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user?.email || 'Instructor';

  const loadDashboard = useCallback(async () => {
    if (authLoading) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await coursesApi.getInstructorDashboard();
      if (res.error) {
        setError(res.error.message || 'Failed to load instructor dashboard metrics');
        return;
      }
      setDashboard(res.data || null);
    } catch (err) {
      setError(err?.message || 'Unexpected error loading instructor workspace');
    } finally {
      setLoading(false);
    }
  }, [authLoading, user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = dashboard?.stats || {
    totalCourses: 0,
    activeCourses: 0,
    totalEnrollments: 0,
    uniqueStudents: 0,
    avgProgressPercent: 0,
    completionRate: 0,
    quizAverage: 0,
    statusCounts: { PUBLISHED: 0, PENDING_REVIEW: 0, DRAFT: 0, APPROVED: 0, REJECTED: 0 },
  };
  const courses = Array.isArray(dashboard?.courses) ? dashboard.courses : [];
  const recentStudents = Array.isArray(dashboard?.recentStudents) ? dashboard.recentStudents : [];

  return (
    <DashboardShell roleTitle="Instructor Portal" navItems={instructorNav}>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Welcome Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">Instructor Workspace</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {displayName}
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Track student enrollment velocity, manage your course curriculums, and monitor review status across your authored catalog.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/instructor/courses/create">
              <Button className="text-xs font-semibold flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                Create New Course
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
            <span className="text-xs">Loading instructor workspace data...</span>
          </Card>
        ) : !error && dashboard && (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-primary rounded-xl">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Enrolled</p>
                  <p className="text-2xl font-extrabold text-slate-900">{stats.totalEnrollments.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-400">{stats.uniqueStudents} unique students</p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Published Courses</p>
                  <p className="text-2xl font-extrabold text-slate-900">{stats.activeCourses}</p>
                  <p className="text-[11px] text-slate-400">
                    {stats.statusCounts.PENDING_REVIEW || 0} Pending · {stats.statusCounts.DRAFT || 0} Draft
                  </p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Avg Quiz Score</p>
                  <p className="text-2xl font-extrabold text-slate-900">{stats.quizAverage}%</p>
                  <p className="text-[11px] text-slate-400">Across authored chapters</p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Completion Rate</p>
                  <p className="text-2xl font-extrabold text-slate-900">{stats.completionRate}%</p>
                  <p className="text-[11px] text-slate-400">Avg progress {stats.avgProgressPercent}%</p>
                </div>
              </Card>
            </div>

            {/* Review Status Breakdown */}
            <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-xl border border-border text-xs">
              <span className="font-semibold text-slate-700 mr-1">Course Status Summary ({stats.totalCourses} total):</span>
              <Badge variant="success">Published: {stats.statusCounts.PUBLISHED || 0}</Badge>
              <Badge variant="warning">Pending Review: {stats.statusCounts.PENDING_REVIEW || 0}</Badge>
              <Badge variant="outline">Draft: {stats.statusCounts.DRAFT || 0}</Badge>
              {stats.statusCounts.APPROVED > 0 && <Badge variant="primary">Approved: {stats.statusCounts.APPROVED}</Badge>}
              {stats.statusCounts.REJECTED > 0 && <Badge variant="danger">Rejected: {stats.statusCounts.REJECTED}</Badge>}
            </div>

            {/* Two-Column Grid: Courses & Students */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">My Author Courses</h2>
                  <Link href="/instructor/courses">
                    <Button variant="ghost" className="text-xs text-primary font-semibold">
                      View All ({courses.length})
                    </Button>
                  </Link>
                </div>

                <div className="space-y-3">
                  {courses.length === 0 ? (
                    <Card className="p-8 text-center text-slate-500 text-xs">
                      No author courses created yet.
                    </Card>
                  ) : (
                    courses.slice(0, 6).map((course) => (
                      <Card key={course.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-sm transition-shadow">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="primary" className="text-[10px]">{course.level}</Badge>
                            <Badge variant={getStatusVariant(course.status)} className="text-[10px]">
                              {course.status}
                            </Badge>
                          </div>
                          <h3 className="font-bold text-slate-900 text-base">{course.title}</h3>
                          <p className="text-xs text-slate-500">
                            {course.totalChapters} Chapters · {course.totalLessons} Lessons · {course.completionRate}% Completion
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-base font-extrabold text-slate-900">{course.enrolledStudents}</div>
                            <div className="text-[10px] text-slate-400">Students</div>
                          </div>
                          <Link href={`/instructor/courses/${course.id}`}>
                            <Button variant="outline" className="text-xs font-semibold flex items-center gap-1">
                              Manage
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">Enrolled Students</h2>
                  <Link href="/instructor/students">
                    <Button variant="ghost" className="text-xs text-primary font-semibold">
                      Directory
                    </Button>
                  </Link>
                </div>

                <div className="space-y-3">
                  {recentStudents.length === 0 ? (
                    <Card className="p-8 text-center text-slate-500 text-xs">
                      No enrolled students yet.
                    </Card>
                  ) : (
                    recentStudents.map((st) => (
                      <Card key={st.enrollmentId} className="p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border bg-slate-100 flex items-center justify-center shrink-0">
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
                          <div className="min-w-0">
                            <h4 className="font-bold text-xs text-slate-900 truncate">{st.name}</h4>
                            <p className="text-[10px] text-slate-500 truncate">{st.courseTitle}</p>
                            <p className="text-[10px] text-primary font-semibold">{st.progressPercent}% progress</p>
                          </div>
                        </div>

                        <Link href={`/instructor/students/${st.id}`} className="shrink-0">
                          <Button variant="outline" className="text-xs py-1 h-auto">
                            View
                          </Button>
                        </Link>
                      </Card>
                    ))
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
