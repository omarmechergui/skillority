'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { coursesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { FileCheck, Edit3, Eye, Loader2, AlertCircle } from 'lucide-react';

export default function InstructorAssessmentsIndexPage() {
  const { user, loading: authLoading } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCourses = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const res = await coursesApi.getCourses({ instructorId: user.id, status: 'ALL', limit: 50 });
      const list = Array.isArray(res.data) ? res.data : res.data?.courses || [];
      setCourses(list);
    } catch (err) {
      setError(err.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user?.id) loadCourses();
  }, [authLoading, user?.id, loadCourses]);

  return (
    <DashboardShell role="INSTRUCTOR" navItems={instructorNav}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-primary" />
            Course Assessments & Quizzes
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Author and preview Final Assessments (80% passing threshold) and Chapter Quizzes for your courses.
          </p>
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
        ) : courses.length === 0 ? (
          <EmptyState
            icon={FileCheck}
            title="No courses yet"
            description="Create a course first to author its chapter quizzes and final assessment."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((course) => (
              <Card key={course.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="text-[10px]">{course.status}</Badge>
                    <span className="text-[11px] text-slate-400">{course.category}</span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900">{course.title}</h2>
                  <p className="text-xs text-slate-500 line-clamp-2">{course.description}</p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-border">
                  <Link href={`/instructor/courses/${course.id}/assessment/edit`} className="flex-1">
                    <Button variant="primary" size="sm" className="w-full text-xs">
                      <Edit3 className="w-3.5 h-3.5 mr-1.5" /> Edit Final Assessment
                    </Button>
                  </Link>
                  <Link href={`/instructor/courses/${course.id}/assessment/preview`}>
                    <Button variant="outline" size="sm" className="text-xs">
                      <Eye className="w-3.5 h-3.5 mr-1" /> Preview
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
