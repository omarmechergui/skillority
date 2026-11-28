'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { coursesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { BookOpen, Plus, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

const STATUS_FILTERS = ['ALL', 'PUBLISHED', 'PENDING_REVIEW', 'DRAFT', 'APPROVED', 'REJECTED'];

function statusBadgeVariant(status) {
  if (status === 'PUBLISHED') return 'success';
  if (status === 'APPROVED') return 'primary';
  if (status === 'PENDING_REVIEW') return 'warning';
  if (status === 'REJECTED') return 'danger';
  return 'outline';
}

export default function InstructorCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const [courses, setCourses] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadInstructorCourses = useCallback(async () => {
    if (authLoading) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await coursesApi.getCourses({
        instructorId: user.id,
        status: statusFilter,
        limit: 50,
      });
      if (res.error) {
        setError(res.error.message || 'Failed to load authored courses');
        setCourses([]);
        return;
      }

      const rawList = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.courses)
        ? res.data.courses
        : [];

      setCourses(
        rawList.map((c) => ({
          id: c.id,
          title: c.title,
          description: c.description || 'No description provided.',
          category: c.category || 'Web Development',
          level: c.level || 'Intermediate',
          status: c.status || 'DRAFT',
          reviewNote: c.reviewNote || null,
          totalChapters: c.chapters?.length || c._count?.chapters || 0,
          totalLessons: c._count?.lessons || 0,
          enrolledStudents: c._count?.enrollments || 0,
        }))
      );
    } catch (err) {
      setError(err?.message || 'Unexpected error while loading courses');
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, statusFilter]);

  useEffect(() => {
    loadInstructorCourses();
  }, [loadInstructorCourses]);

  return (
    <DashboardShell roleTitle="Instructor Portal" navItems={instructorNav}>
      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              My Author Courses
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Design curriculums, organize chapters, author lessons, and submit for Admin publishing approval.
            </p>
          </div>

          <Link href="/instructor/courses/create">
            <Button className="text-xs font-semibold flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              Create New Course
            </Button>
          </Link>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2 text-xs">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-medium border transition-colors ${
                statusFilter === st
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-border hover:bg-slate-50'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={loadInstructorCourses} className="text-xs border-rose-300 bg-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </Card>
        )}

        {loading && (
          <Card className="p-10 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span>Loading your courses...</span>
          </Card>
        )}

        {!loading && !error && courses.length === 0 && (
          <Card className="p-8 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              {statusFilter === 'ALL' ? 'No courses created yet' : `No courses with status ${statusFilter}`}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Get started by clicking &quot;Create New Course&quot; to author chapters and lessons.
            </p>
            <Link href="/instructor/courses/create">
              <Button size="sm" className="text-xs">Create Your First Course</Button>
            </Link>
          </Card>
        )}

        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-sm transition-shadow">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="primary" className="text-[10px]">{course.level}</Badge>
                  <Badge variant={statusBadgeVariant(course.status)} className="text-[10px]">
                    {course.status}
                  </Badge>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500 font-medium">{course.category}</span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">{course.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{course.description}</p>
                {course.reviewNote && course.status !== 'PUBLISHED' && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md inline-block">
                    Note: {course.reviewNote}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-slate-600 pt-1">
                  <span>{course.totalChapters} Chapters</span>
                  <span>•</span>
                  <span>{course.totalLessons} Lessons</span>
                </div>
              </div>

              <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6">
                <div className="text-right">
                  <div className="text-xl font-bold text-slate-900">{course.enrolledStudents}</div>
                  <div className="text-[11px] text-slate-400">Students</div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/instructor/courses/${course.id}`}>
                    <Button variant="outline" className="text-xs font-semibold">
                      Manage
                    </Button>
                  </Link>
                  <Link href={`/instructor/courses/${course.id}/curriculum`}>
                    <Button className="text-xs font-semibold">
                      Curriculum
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
