'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import DashboardShell from '@/components/layout/DashboardShell';
import { studentNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { learningApi, assessmentApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import {
  TrendingUp,
  Clock,
  Award,
  BookOpen,
  CheckCircle2,
  Zap,
  ArrowRight,
  ExternalLink,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

export default function StudentProgressPage() {
  const { user, loading: authLoading } = useAuth();
  const [filter, setFilter] = useState('ALL');
  const [enrollments, setEnrollments] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProgress = useCallback(async () => {
    if (authLoading) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [enrRes, certRes] = await Promise.all([
        learningApi.getMyEnrollments(),
        assessmentApi.getMyCertificates(),
      ]);

      if (enrRes.error) {
        setError(enrRes.error.message || 'Failed to load enrolled course progress');
        return;
      }
      if (certRes.error) {
        setError(certRes.error.message || 'Failed to load certificates');
        return;
      }

      setEnrollments(Array.isArray(enrRes.data) ? enrRes.data : []);
      setCertificates(Array.isArray(certRes.data) ? certRes.data : []);
    } catch (err) {
      setError(err?.message || 'Unexpected error while loading progress');
    } finally {
      setLoading(false);
    }
  }, [authLoading, user]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  // Compute exact schema-backed metrics
  const courseProgress = enrollments.map((e) => {
    const c = e.course || {};
    const chapters = Array.isArray(c.chapters) ? c.chapters : [];
    const allLessons = chapters.flatMap((ch) => (Array.isArray(ch.lessons) ? ch.lessons : []));
    const lessonIdSet = new Set(allLessons.map((l) => l.id));
    const completedSet = new Set(Array.isArray(e.completedLessonIds) ? e.completedLessonIds : []);

    const completedLessons =
      allLessons.length > 0
        ? allLessons.filter((l) => completedSet.has(l.id)).length
        : completedSet.size;
    const totalLessons = allLessons.length;
    const completedChapters = chapters.filter(
      (ch) => Array.isArray(ch.lessons) && ch.lessons.length > 0 && ch.lessons.every((l) => completedSet.has(l.id))
    ).length;
    const totalChapters = chapters.length || c._count?.chapters || 0;
    const completedMinutes = allLessons
      .filter((l) => completedSet.has(l.id))
      .reduce((sum, l) => sum + (Number(l.duration) || 0), 0);

    const progress = Math.round(Number(e.progressPercent) || 0);
    const isCompleted = Boolean(e.isCompleted) || progress >= 100;
    const instrProf = c.instructor?.profile;
    const instrName = instrProf
      ? `${instrProf.firstName || ''} ${instrProf.lastName || ''}`.trim()
      : 'Skillority Faculty';

    return {
      id: c.id || e.courseId,
      enrollmentId: e.id,
      title: c.title || 'Course',
      category: c.category || 'General',
      level: c.level || 'Intermediate',
      thumbnail: c.thumbnail || null,
      instructor: instrName,
      progress,
      badge: isCompleted ? 'Completed' : 'In Progress',
      completedLessons,
      totalLessons,
      completedChapters,
      totalChapters,
      completedMinutes,
    };
  });

  const completedCourses = courseProgress.filter((c) => c.badge === 'Completed');
  const inProgressCourses = courseProgress.filter((c) => c.badge === 'In Progress');
  const overallCompletion =
    courseProgress.length > 0
      ? Math.round(courseProgress.reduce((sum, c) => sum + c.progress, 0) / courseProgress.length)
      : 0;
  const totalCompletedMinutes = courseProgress.reduce((sum, c) => sum + c.completedMinutes, 0);
  const hoursCompleted = Math.round((totalCompletedMinutes / 60) * 10) / 10;
  const totalCompletedLessons = courseProgress.reduce((sum, c) => sum + c.completedLessons, 0);

  // Category competency breakdown derived strictly from enrolled courses
  const categoryStatsMap = new Map();
  for (const cp of courseProgress) {
    const entry = categoryStatsMap.get(cp.category) || { name: cp.category, sum: 0, count: 0 };
    entry.sum += cp.progress;
    entry.count += 1;
    categoryStatsMap.set(cp.category, entry);
  }
  const categoryBreakdown = Array.from(categoryStatsMap.values()).map((entry) => {
    const avg = Math.round(entry.sum / entry.count);
    return {
      name: entry.name,
      coursesCount: entry.count,
      progress: avg,
      level: avg >= 80 ? 'Proficient' : avg >= 40 ? 'Developing' : 'Starter',
    };
  });

  const filteredCourses = courseProgress.filter((c) => {
    if (filter === 'IN_PROGRESS') return c.badge === 'In Progress';
    if (filter === 'COMPLETED') return c.badge === 'Completed';
    return true;
  });

  return (
    <DashboardShell role="STUDENT" navItems={studentNav}>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">Performance &amp; Mastery</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Learning Progress &amp; Analytics
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Track your enrolled course completion rate, completed lesson hours, earned certificates, and category mastery.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/student/learn">
              <Button variant="outline" className="text-xs font-medium">
                Browse More Courses
              </Button>
            </Link>
            <Link href="/student/wallet">
              <Button className="text-xs font-medium flex items-center gap-1.5">
                <Zap className="w-4 h-4 fill-white" />
                View Wallet &amp; Rewards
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
            <Button variant="outline" size="sm" onClick={loadProgress} className="text-xs border-rose-300 bg-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </Card>
        )}

        {loading ? (
          <Card className="p-12 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span>Loading your learning analytics...</span>
          </Card>
        ) : !error && (
          <>
            {/* Top Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Overall Completion</p>
                  <p className="text-2xl font-extrabold text-slate-900">{overallCompletion}%</p>
                  <p className="text-[11px] text-slate-400">{inProgressCourses.length} in progress</p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Completed Courses</p>
                  <p className="text-2xl font-extrabold text-slate-900">{completedCourses.length}</p>
                  <p className="text-[11px] text-slate-400">{totalCompletedLessons} lessons finished</p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Content Hours</p>
                  <p className="text-2xl font-extrabold text-slate-900">{hoursCompleted} hrs</p>
                  <p className="text-[11px] text-slate-400">{totalCompletedMinutes} lesson mins</p>
                </div>
              </Card>

              <Card className="p-5 flex items-center gap-4">
                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Certificates</p>
                  <p className="text-2xl font-extrabold text-slate-900">{certificates.length}</p>
                  <p className="text-[11px] text-slate-400">Verified credentials</p>
                </div>
              </Card>
            </div>

            {/* Earned Certificates + Category Competency */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Earned Credentials (2 cols) */}
              <Card className="lg:col-span-2 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Earned Certificates</h2>
                    <p className="text-xs text-slate-500">Course completion &amp; final assessment credentials</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {certificates.length} Credential(s)
                  </Badge>
                </div>

                {certificates.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-border rounded-xl">
                    Complete a course (100%) or pass a final assessment to earn verified credentials.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {certificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2 flex flex-col justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant={cert.type === 'FINAL_ASSESSMENT' ? 'warning' : 'success'} className="text-[10px]">
                              {cert.type.replace('_', ' ')}
                            </Badge>
                            <span className="text-[11px] text-slate-500">
                              {cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString() : ''}
                            </span>
                          </div>
                          <h3 className="font-bold text-sm text-slate-900 line-clamp-2">
                            {cert.course?.title || 'Verified Course Certificate'}
                          </h3>
                          <p className="text-[11px] font-mono text-slate-600">{cert.credentialId}</p>
                        </div>

                        <div className="pt-2 flex items-center justify-between border-t border-emerald-100">
                          <Link
                            href={`/student/courses/${cert.courseId}`}
                            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                          >
                            View Course <ExternalLink className="w-3 h-3" />
                          </Link>
                          <Link
                            href={`/verify/${cert.credentialId}`}
                            className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
                          >
                            Verify / PDF <ExternalLink className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Category Progress Breakdown (1 col) */}
              <Card className="p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Track Mastery</h2>
                  <p className="text-xs text-slate-500">Completion rate by enrolled category</p>
                </div>

                <div className="space-y-4">
                  {categoryBreakdown.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">Enroll in a course to track category progress.</p>
                  ) : (
                    categoryBreakdown.map((cat) => (
                      <div key={cat.name} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-800">{cat.name}</span>
                          <span className="text-slate-500 font-medium">{cat.progress}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${cat.progress}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>{cat.coursesCount} enrolled track(s)</span>
                          <span className="font-medium text-slate-600">{cat.level}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>

            {/* Enrolled Courses Progress */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Enrolled Course Progress</h2>
                  <p className="text-xs text-slate-500">Detailed breakdown of active and completed curricula</p>
                </div>

                <div className="inline-flex rounded-lg border border-border p-1 bg-slate-50 text-xs">
                  <button
                    type="button"
                    onClick={() => setFilter('ALL')}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                      filter === 'ALL' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Tracks ({courseProgress.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('IN_PROGRESS')}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                      filter === 'IN_PROGRESS' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    In Progress ({inProgressCourses.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('COMPLETED')}
                    className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                      filter === 'COMPLETED' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Completed ({completedCourses.length})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredCourses.length === 0 ? (
                  <div className="col-span-full">
                    <Card className="p-8 text-center text-slate-500 text-xs">
                      No enrolled course tracks found matching criteria.
                    </Card>
                  </div>
                ) : (
                  filteredCourses.map((course) => (
                    <Card key={course.enrollmentId} className="overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                      <div>
                        <div className="relative h-40 w-full bg-slate-100 flex items-center justify-center">
                          {course.thumbnail ? (
                            <Image
                              src={course.thumbnail}
                              alt={course.title}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <BookOpen className="w-10 h-10 text-primary" />
                          )}
                          <div className="absolute top-3 right-3">
                            <Badge variant={course.badge === 'Completed' ? 'success' : 'primary'}>
                              {course.badge}
                            </Badge>
                          </div>
                        </div>

                        <div className="p-5 space-y-3">
                          <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2">
                            {course.title}
                          </h3>
                          <p className="text-xs text-slate-500">Instructor: {course.instructor}</p>

                          <div className="space-y-1 pt-2">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-500 font-medium">Progress</span>
                              <span className="font-bold text-slate-900">{course.progress}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{ width: `${course.progress}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 pt-2 border-t border-border">
                            <div>
                              <span className="block text-slate-400 text-[11px]">Lessons</span>
                              <span className="font-semibold text-slate-700">
                                {course.completedLessons}/{course.totalLessons}
                              </span>
                            </div>
                            <div>
                              <span className="block text-slate-400 text-[11px]">Chapters</span>
                              <span className="font-semibold text-slate-700">
                                {course.completedChapters}/{course.totalChapters}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 pt-0">
                        <Link href={`/student/courses/${course.id}`}>
                          <Button variant="outline" className="w-full text-xs font-semibold flex items-center justify-center gap-1.5">
                            {course.badge === 'Completed' ? 'Review Course' : 'Resume Learning'}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
