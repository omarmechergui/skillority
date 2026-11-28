'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { studentNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { coursesApi, learningApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import {
  BookOpen,
  Clock,
  PlayCircle,
  CheckCircle2,
  Lock,
  Coins,
  FileQuestion,
  HelpCircle,
  FileText,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function ChapterDetailsPage() {
  const params = useParams();
  const courseId = params?.id || '';
  const chapterId = params?.chapterId || '';
  const { user, loading: authLoading } = useAuth();

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadChapter = useCallback(async () => {
    if (authLoading || !courseId) return;
    setLoading(true);
    setError(null);
    try {
      const [cRes, eRes] = await Promise.all([
        coursesApi.getCourse(courseId),
        user?.id ? learningApi.getMyEnrollments() : Promise.resolve({ data: [], error: null }),
      ]);
      if (cRes.error || !cRes.data) {
        setError(cRes.error?.message || 'Course chapter could not be found');
        setCourse(null);
        return;
      }
      setCourse(cRes.data);
      if (!eRes.error && Array.isArray(eRes.data)) {
        setEnrollment(eRes.data.find((e) => e.courseId === courseId) || null);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load chapter details');
    } finally {
      setLoading(false);
    }
  }, [authLoading, courseId, user]);

  useEffect(() => {
    loadChapter();
  }, [loadChapter]);

  if (loading || authLoading) {
    return (
      <DashboardShell role="STUDENT" navItems={studentNav}>
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-slate-500">Loading chapter details...</p>
        </div>
      </DashboardShell>
    );
  }

  const chapters = course?.chapters || [];
  const chapter = chapters.find((ch) => ch.id === chapterId) || null;

  if (error || !course || !chapter) {
    return (
      <DashboardShell role="STUDENT" navItems={studentNav}>
        <div className="space-y-6 max-w-4xl mx-auto py-12 text-center">
          <Card className="p-8 text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Chapter Not Found</h2>
            <p className="text-sm text-slate-500">{error || 'The requested course chapter could not be found.'}</p>
            <Link href={courseId ? `/student/courses/${courseId}` : '/student/learn'}>
              <Button variant="outline" className="text-xs">Back to Course</Button>
            </Link>
          </Card>
        </div>
      </DashboardShell>
    );
  }

  const chapterNumber = chapter.order ?? 0;
  const isFree = chapterNumber <= 5 || chapter.isFree === true;
  const isUnlocked =
    isFree ||
    (Boolean(enrollment) && Array.isArray(enrollment.unlockedChapterIds) && enrollment.unlockedChapterIds.includes(chapter.id));
  const completedIds = new Set(enrollment?.completedLessonIds || []);
  const lessons = chapter.lessons || [];
  const totalMinutes = lessons.reduce((sum, l) => sum + (Number(l.duration) || 15), 0);

  return (
    <DashboardShell role="STUDENT" navItems={studentNav}>
      <div className="space-y-8 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/student/learn" className="hover:text-primary transition-colors">Learn</Link>
          <span>/</span>
          <Link href={`/student/courses/${course.id}`} className="hover:text-primary transition-colors line-clamp-1 max-w-[200px]">
            {course.title}
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-900">Chapter {chapterNumber}</span>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Chapter {chapterNumber}
              </span>
              {isFree ? (
                <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200">
                  Free Chapter
                </Badge>
              ) : (
                <Badge variant="warning" className="text-amber-800 bg-amber-50 border-amber-200">
                  {chapter.coinsCost || 50} Coins
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4 text-slate-400" /> {lessons.length} Lessons
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-slate-400" /> {totalMinutes} mins
              </span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {chapter.title}
          </h1>

          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Coins className="w-4 h-4 text-amber-600" />
              <span>
                Earn <strong>+{chapter.quiz?.rewardCoins || 20} Skillority Coins</strong> upon passing the Chapter Quiz.
              </span>
            </div>

            {!isUnlocked ? (
              <Link href={`/student/courses/${course.id}`}>
                <Button variant="secondary" size="md" className="bg-amber-100 text-amber-900 border-amber-300">
                  <Lock className="w-4 h-4 mr-2" /> Unlock on Course Syllabus
                </Button>
              </Link>
            ) : lessons.length > 0 ? (
              <Link href={`/student/courses/${course.id}/chapters/${chapter.id}/lessons/${lessons[0].id}`}>
                <Button variant="primary" size="md">
                  <PlayCircle className="w-4 h-4 mr-2" /> Start Chapter Lessons
                </Button>
              </Link>
            ) : null}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Chapter Lessons</h2>
            <span className="text-xs text-slate-500">{lessons.length} lessons</span>
          </div>

          <div className="space-y-3">
            {lessons.map((lesson, idx) => {
              const isLessonCompleted = completedIds.has(lesson.id);
              return (
                <Card
                  key={lesson.id}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:border-blue-200 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-slate-600" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">Lesson {idx + 1}</span>
                        {isLessonCompleted && (
                          <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 hover:text-primary transition-colors">
                        <Link href={`/student/courses/${course.id}/chapters/${chapter.id}/lessons/${lesson.id}`}>
                          {lesson.title}
                        </Link>
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs text-slate-400 hidden sm:inline">{lesson.duration || 15} mins</span>
                    {isUnlocked ? (
                      <Link href={`/student/courses/${course.id}/chapters/${chapter.id}/lessons/${lesson.id}`}>
                        <Button variant={isLessonCompleted ? 'secondary' : 'primary'} size="sm">
                          {isLessonCompleted ? 'Review' : 'Start'}
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/student/courses/${course.id}`}>
                        <Button variant="outline" size="sm">
                          <Lock className="w-3.5 h-3.5 mr-1" /> Locked
                        </Button>
                      </Link>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {chapter.quiz && (
          <div className="p-6 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent rounded-xl border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FileQuestion className="w-5 h-5 text-amber-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Milestone Knowledge Check
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{chapter.quiz.title}</h3>
              <p className="text-xs text-slate-600 max-w-xl">
                Passing threshold is {chapter.quiz.passingScore || 70}%. Successful first-time completion awards +{chapter.quiz.rewardCoins || 20} Skillority Coins.
              </p>
            </div>

            <div>
              <Link href={`/student/courses/${course.id}/chapters/${chapter.id}/quiz`}>
                <Button variant="primary" size="md" className="bg-amber-600 hover:bg-amber-700 text-white border-0 shadow-sm">
                  <HelpCircle className="w-4 h-4 mr-2" /> Take Chapter Quiz (+{chapter.quiz.rewardCoins || 20} Coins)
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
