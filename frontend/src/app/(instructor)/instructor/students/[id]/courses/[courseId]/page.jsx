'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { coursesApi } from '@/lib/api';
import { ArrowLeft, CheckCircle2, Lock, Loader2, AlertCircle } from 'lucide-react';

export default function InstructorStudentCourseProgressPage() {
  const params = useParams();
  const studentId = params?.id || '';
  const courseId = params?.courseId || '';

  const [studentDetail, setStudentDetail] = useState(null);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!studentId || !courseId) return;
    setLoading(true);
    setError('');
    try {
      const [stuRes, crsRes] = await Promise.all([
        coursesApi.getInstructorStudentDetail(studentId),
        coursesApi.getCourse(courseId),
      ]);
      if (stuRes.error) throw new Error(stuRes.error.message || 'Failed to load student progress');
      if (crsRes.error) throw new Error(crsRes.error.message || 'Failed to load course');
      setStudentDetail(stuRes.data);
      setCourse(crsRes.data);
    } catch (err) {
      setError(err.message || 'Could not load course progress.');
    } finally {
      setLoading(false);
    }
  }, [studentId, courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const enrollment = studentDetail?.enrollments?.find((e) => e.courseId === courseId);
  const completedIds = enrollment?.completedLessonIds || [];
  const unlockedIds = enrollment?.unlockedChapterIds || [];

  return (
    <DashboardShell role="INSTRUCTOR" navItems={instructorNav}>
      <div className="max-w-5xl mx-auto space-y-6">
        <Link
          href={`/instructor/students/${studentId}`}
          className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Student Profile
        </Link>

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : error ? (
          <Card className="p-6 border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900">{course?.title || 'Course Progress'}</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Learner: {studentDetail?.student?.profile?.firstName} {studentDetail?.student?.profile?.lastName} ({studentDetail?.student?.email})
                </p>
              </div>
              <Badge variant="primary">
                Overall: {Math.round(enrollment?.progressPercent || 0)}%
              </Badge>
            </Card>

            <div className="space-y-4">
              {(course?.chapters || []).map((ch) => {
                const isFree = ch.order <= 5 || ch.isFree;
                const isUnlocked = isFree || unlockedIds.includes(ch.id);
                return (
                  <Card key={ch.id} className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-slate-900">
                        Chapter {ch.order}: {ch.title}
                      </h2>
                      {isUnlocked ? (
                        <Badge variant="success" className="text-[10px]">Unlocked</Badge>
                      ) : (
                        <Badge variant="warning" className="text-[10px] flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Locked ({ch.coinsCost || 50} Coins)
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {(ch.lessons || []).map((lesson) => {
                        const done = completedIds.includes(lesson.id);
                        return (
                          <div
                            key={lesson.id}
                            className="flex items-center justify-between text-xs py-1.5 px-3 rounded-lg bg-slate-50"
                          >
                            <span className="text-slate-700">{lesson.title}</span>
                            {done ? (
                              <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                              </span>
                            ) : (
                              <span className="text-slate-400">Pending</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
