'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { coursesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function StudentLearningProgressPage() {
  const params = useParams();
  const studentId = params?.id || '';
  const { user, loading: authLoading } = useAuth();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStudent = useCallback(async () => {
    if (authLoading || !studentId) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await coursesApi.getInstructorStudentDetail(studentId);
      if (res.error || !res.data) {
        setError(res.error?.message || 'Student enrollment record not found in your courses');
        setStudent(null);
        return;
      }
      setStudent(res.data);
    } catch (err) {
      setError(err?.message || 'Failed to load student progress');
      setStudent(null);
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, studentId]);

  useEffect(() => {
    loadStudent();
  }, [loadStudent]);

  if (loading) {
    return (
      <DashboardShell roleTitle="Instructor Portal" navItems={instructorNav}>
        <Card className="p-12 max-w-4xl mx-auto flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-xs">Loading learner progress record...</span>
        </Card>
      </DashboardShell>
    );
  }

  if (error || !student) {
    return (
      <DashboardShell roleTitle="Instructor Portal" navItems={instructorNav}>
        <div className="space-y-6 max-w-4xl mx-auto py-12 text-center">
          <Card className="p-8 text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Student Not Found</h2>
            <p className="text-sm text-slate-500">{error || 'The requested student learning record could not be found.'}</p>
            <Link href="/instructor/students">
              <Button variant="outline" className="text-xs">Back to Students</Button>
            </Link>
          </Card>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell roleTitle="Instructor Portal" navItems={instructorNav}>
      <div className="space-y-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-3">
          <Link href="/instructor/students">
            <Button variant="ghost" className="p-2 text-slate-500 hover:text-slate-900">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <Badge variant="primary" className="text-[10px]">Student Progress Audit</Badge>
            <h1 className="text-2xl font-bold text-slate-900">{student.name}</h1>
          </div>
        </div>

        <Card className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-border shrink-0 bg-slate-100 flex items-center justify-center">
            {student.avatar ? (
              <Image
                src={student.avatar}
                alt={student.name}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <span className="text-xl font-bold text-slate-400">{student.name?.charAt(0) || 'S'}</span>
            )}
          </div>

          <div className="space-y-1 flex-1">
            <h2 className="text-xl font-bold text-slate-900">{student.name}</h2>
            <p className="text-xs text-slate-500">{student.email}</p>
            {(student.university || student.major) && (
              <p className="text-xs text-slate-500">
                {[student.major, student.university].filter(Boolean).join(' · ')}
              </p>
            )}
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-600">
              <span className="flex items-center gap-1 font-semibold text-primary">
                <BookOpen className="w-4 h-4" />
                {student.totalEnrollments} Enrolled Course(s)
              </span>
              <span className="flex items-center gap-1 font-semibold text-emerald-600">
                <Award className="w-4 h-4" />
                {student.quizScoreAvg} Quiz Average
              </span>
            </div>
          </div>
        </Card>

        {/* Course Progress Breakdown */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900">Enrolled Authored Courses</h3>
          {student.courses.map((c) => (
            <Card key={c.enrollmentId} className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-[10px]">{c.category}</Badge>
                    <Badge variant={c.isCompleted ? 'success' : 'primary'} className="text-[10px]">
                      {c.isCompleted ? 'Completed' : 'In Progress'}
                    </Badge>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{c.title}</h4>
                </div>
                <div className="text-xs text-slate-500">
                  {c.completedLessonsCount} / {c.totalLessonsCount} Lessons Completed
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-border">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Curriculum Completion:</span>
                  <span className="font-bold text-slate-900">{c.progressPercent}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${c.progressPercent}%` }} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
