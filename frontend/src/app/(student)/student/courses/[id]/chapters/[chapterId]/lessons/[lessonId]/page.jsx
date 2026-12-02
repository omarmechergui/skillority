'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { studentNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { coursesApi, learningApi, assessmentApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  PlayCircle,
  Code,
  ListOrdered,
  HelpCircle,
  Loader2,
  Lock,
  AlertCircle,
  Info,
  Volume2,
  Square,
  Image as ImageIcon,
} from 'lucide-react';

function renderLessonContent(content) {
  if (!content) return null;
  if (typeof content === 'string') {
    return <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{content}</p>;
  }

  const blocks = Array.isArray(content.blocks) ? content.blocks : [];
  const hasTextBlock = blocks.some((b) => String(b.type || '').toUpperCase() === 'TEXT' && b.content);
  const hasCodeBlock = blocks.some((b) => String(b.type || '').toUpperCase() === 'CODE' && b.content);
  const takeaways = Array.isArray(content.keyTakeaways) ? content.keyTakeaways : [];

  return (
    <div className="space-y-5">
      {!hasTextBlock && content.lead && (
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{content.lead}</p>
      )}

      {blocks.length > 0 && (
        <div className="space-y-4">
          {blocks.map((block, index) => {
            const type = String(block.type || 'TEXT').toUpperCase();
            const key = block.id || `block-${index}`;

            if (type === 'IMAGE' && (block.url || block.content)) {
              return (
                <figure key={key} className="space-y-2">
                  <div className="rounded-xl overflow-hidden border border-border bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={block.url || block.content}
                      alt={block.caption || 'Lesson visual'}
                      className="w-full max-h-96 object-contain mx-auto"
                    />
                  </div>
                  {block.caption && (
                    <figcaption className="text-xs text-slate-500 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" /> {block.caption}
                    </figcaption>
                  )}
                </figure>
              );
            }

            if (type === 'VIDEO' && (block.url || block.content)) {
              return (
                <div key={key} className="rounded-xl overflow-hidden border border-border bg-slate-900">
                  <video src={block.url || block.content} controls className="w-full max-h-96" />
                </div>
              );
            }

            if (type === 'QUICK_TEST') {
              return null;
            }

            if (type === 'CODE') {
              return (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-primary" /> Reference Implementation
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {block.language || 'code'}
                    </span>
                  </div>
                  <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800">
                    <code>{block.content}</code>
                  </pre>
                  {block.result && (
                    <div className="p-3 bg-slate-100 border border-border rounded-lg text-xs font-mono text-slate-800">
                      <span className="font-sans font-semibold text-slate-500 mr-2">Expected Output:</span>
                      {block.result}
                    </div>
                  )}
                </div>
              );
            }

            if (type === 'CALLOUT') {
              return (
                <div
                  key={key}
                  className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-950 font-medium flex items-start gap-2.5 leading-relaxed"
                >
                  <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span className="whitespace-pre-line">{block.content}</span>
                </div>
              );
            }

            if (type === 'LIST' && Array.isArray(block.items)) {
              return (
                <ul key={key} className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {block.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              );
            }

            return (
              <div key={key} className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {block.content}
              </div>
            );
          })}
        </div>
      )}

      {takeaways.length > 0 && (
        <div className="p-4 bg-slate-50 rounded-xl border border-border space-y-2">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Key Takeaways</h4>
          <ul className="space-y-1.5 text-xs text-slate-600">
            {takeaways.map((point, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!hasCodeBlock && content.codeSnippet && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <Code className="w-4 h-4 text-primary" /> Reference Implementation
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Code</span>
          </div>
          <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800">
            <code>{content.codeSnippet}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

export default function StudentLessonViewerPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const courseId = params?.id || '';
  const chapterId = params?.chapterId || '';
  const lessonId = params?.lessonId || '';

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [quickAnswers, setQuickAnswers] = useState({});
  const [quickResult, setQuickResult] = useState(null);
  const [quickSubmitting, setQuickSubmitting] = useState(false);

  const loadLessonData = useCallback(async () => {
    if (authLoading || !courseId) return;
    setLoading(true);
    setError(null);
    try {
      const [courseRes, enrollmentsRes] = await Promise.all([
        coursesApi.getCourse(courseId, { includeContent: 'true' }),
        user?.id ? learningApi.getMyEnrollments() : Promise.resolve({ data: [], error: null }),
      ]);

      if (courseRes.error || !courseRes.data) {
        setError(courseRes.error?.message || 'Course not found');
        setCourse(null);
        return;
      }

      setCourse(courseRes.data);

      if (!enrollmentsRes.error && Array.isArray(enrollmentsRes.data)) {
        const current = enrollmentsRes.data.find((e) => e.courseId === courseId);
        setEnrollment(current || null);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load lesson');
    } finally {
      setLoading(false);
    }
  }, [authLoading, courseId, user]);

  useEffect(() => {
    loadLessonData();
  }, [loadLessonData]);

  if (loading || authLoading) {
    return (
      <DashboardShell role="STUDENT" navItems={studentNav}>
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-xs text-slate-500">Loading lesson content...</p>
        </div>
      </DashboardShell>
    );
  }

  if (error || !course) {
    return (
      <DashboardShell role="STUDENT" navItems={studentNav}>
        <div className="space-y-6 max-w-4xl mx-auto py-12 text-center">
          <Card className="p-8 text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">Lesson Not Found</h2>
            <p className="text-sm text-slate-500">{error || 'The requested course lesson could not be found.'}</p>
            <Link href="/student/learn">
              <Button variant="outline" className="text-xs">Back to Learning</Button>
            </Link>
          </Card>
        </div>
      </DashboardShell>
    );
  }

  const chapters = course.chapters || [];
  const chapter = chapters.find((ch) => ch.id === chapterId) || chapters[0] || { lessons: [] };
  const chapterLessons = chapter.lessons || [];
  const currentLessonIndex = chapterLessons.findIndex((l) => l.id === lessonId);
  const lesson =
    currentLessonIndex >= 0
      ? chapterLessons[currentLessonIndex]
      : chapterLessons[0] || { id: lessonId, title: 'Lesson', content: undefined };

  const prevLesson = currentLessonIndex > 0 ? chapterLessons[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < chapterLessons.length - 1
      ? chapterLessons[currentLessonIndex + 1]
      : null;

  const isPrivileged = user?.role === 'ADMIN' || (user?.role === 'INSTRUCTOR' && course.instructorId === user?.id);
  const isChapterFree = (chapter.order ?? 0) <= 5 || chapter.isFree === true;
  const unlockedIds = enrollment?.unlockedChapterIds || [];
  const hasChapterAccess =
    isPrivileged ||
    (!chapter.isLocked && Boolean(enrollment) && (isChapterFree || unlockedIds.includes(chapter.id))) ||
    Boolean(lesson.content !== undefined);

  const completedLessonIds = enrollment?.completedLessonIds || [];
  const isCompleted = completedLessonIds.includes(lesson.id);

  const handleMarkComplete = async () => {
    setCompleting(true);
    setActionError(null);
    try {
      if (user && lesson.id) {
        const res = await learningApi.completeLesson(courseId, lesson.id);
        if (res.error) {
          setActionError(res.error.message || 'Failed to mark lesson complete');
          return;
        }
        if (res?.data) {
          setEnrollment(res.data);
        }
      }

      if (nextLesson) {
        router.push(`/student/courses/${course.id}/chapters/${chapter.id}/lessons/${nextLesson.id}`);
      } else {
        router.push(`/student/courses/${course.id}/chapters/${chapter.id}/quiz`);
      }
    } catch (err) {
      setActionError(err?.message || 'Failed to update lesson completion');
    } finally {
      setCompleting(false);
    }
  };

  return (
    <DashboardShell role="STUDENT" navItems={studentNav}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header / Breadcrumb Bar */}
        <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-xl border border-border shadow-sm">
          <div className="flex items-center gap-3">
            <Link
              href={`/student/courses/${course.id}`}
              className="text-slate-400 hover:text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-primary uppercase tracking-wider">
                  Chapter {chapter.order !== undefined ? chapter.order : 0}
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-xs text-slate-500 truncate max-w-[200px] sm:max-w-md">
                  {chapter.title}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate max-w-sm sm:max-w-xl">
                {lesson?.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden text-xs"
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
            >
              <ListOrdered className="w-4 h-4 mr-1" /> Curriculum
            </Button>

            {hasChapterAccess && (
              <Button
                variant={isCompleted ? 'secondary' : 'primary'}
                size="sm"
                onClick={handleMarkComplete}
                disabled={completing}
                className="text-xs font-semibold"
              >
                {completing ? (
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" />
                )}
                {isCompleted ? 'Completed' : 'Mark as Complete'}
              </Button>
            )}
          </div>
        </div>

        {actionError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Main Lesson Body */}
          <div className="lg:col-span-3 space-y-6">
            {!hasChapterAccess || lesson.content === undefined ? (
              <Card className="p-8 sm:p-10 text-center space-y-4 bg-white border-border shadow-sm">
                <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {!enrollment ? 'Enrollment Required' : `Chapter ${chapter.order} Is Locked`}
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {!enrollment
                    ? 'Enroll in this course for free on the course syllabus page to unlock Chapters 0–5 lessons.'
                    : `This advanced chapter requires unlocking with ${chapter.coinsCost || 50} Skillority Coins before viewing its lesson materials.`}
                </p>
                <div>
                  <Link href={`/student/courses/${course.id}`}>
                    <Button variant="primary" size="md" className="text-xs">
                      Go to Course Syllabus
                    </Button>
                  </Link>
                </div>
              </Card>
            ) : (
              <Card className="p-6 sm:p-8 space-y-6 bg-white border-border shadow-sm">
                <div className="relative aspect-video w-full bg-slate-900 rounded-xl overflow-hidden flex flex-col items-center justify-center text-white shadow-inner">
                  <div className="p-4 bg-primary/20 backdrop-blur-md rounded-full border border-primary/40 text-primary mb-3">
                    <PlayCircle className="w-12 h-12 text-white fill-primary" />
                  </div>
                  <h3 className="text-base font-bold text-white px-4 text-center">{lesson?.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">Interactive Lesson Viewer · {lesson?.duration || 15} mins</p>
                </div>

                {/* Structured Lesson Body */}
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Overview &amp; Core Principles</h2>
                    {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={() => {
                          if (isSpeaking) {
                            window.speechSynthesis.cancel();
                            setIsSpeaking(false);
                            return;
                          }
                          const blocks = Array.isArray(lesson.content?.blocks) ? lesson.content.blocks : [];
                          const audioBlock = blocks.find((b) => String(b.type || '').toUpperCase() === 'AI_AUDIO');
                          const textToRead =
                            audioBlock?.content ||
                            lesson.content?.lead ||
                            blocks
                              .filter((b) => String(b.type || '').toUpperCase() === 'TEXT')
                              .map((b) => b.content)
                              .join('. ');
                          if (!textToRead) return;
                          window.speechSynthesis.cancel();
                          const utter = new SpeechSynthesisUtterance(textToRead);
                          utter.onend = () => setIsSpeaking(false);
                          utter.onerror = () => setIsSpeaking(false);
                          setIsSpeaking(true);
                          window.speechSynthesis.speak(utter);
                        }}
                      >
                        {isSpeaking ? (
                          <><Square className="w-3.5 h-3.5 mr-1.5 text-rose-600" /> Stop AI Voice</>
                        ) : (
                          <><Volume2 className="w-3.5 h-3.5 mr-1.5 text-primary" /> Listen (AI Voice)</>
                        )}
                      </Button>
                    )}
                  </div>
                  {renderLessonContent(lesson.content)}
                </div>

                {/* 5-Question Quick Test (when authored) */}
                {(() => {
                  const blocks = Array.isArray(lesson.content?.blocks) ? lesson.content.blocks : [];
                  const qtBlock = blocks.find((b) => String(b.type || '').toUpperCase() === 'QUICK_TEST');
                  const qtQuestions = Array.isArray(qtBlock?.questions)
                    ? qtBlock.questions
                    : (Array.isArray(lesson.content?.quickTest?.questions) ? lesson.content.quickTest.questions : []);
                  if (qtQuestions.length === 0) return null;
                  return (
                    <div className="p-5 rounded-xl border border-border bg-slate-50 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900">Quick Knowledge Check ({qtQuestions.length} Questions)</h3>
                        <Badge variant="primary" className="text-[10px]">80% to Pass</Badge>
                      </div>
                      {qtQuestions.map((q, qIdx) => {
                        const qKey = q.id !== undefined ? q.id : qIdx;
                        return (
                          <div key={qKey} className="p-3 bg-white rounded-lg border border-border space-y-2">
                            <p className="text-xs font-semibold text-slate-900">
                              {qIdx + 1}. {q.question || q.prompt}
                            </p>
                            <div className="space-y-1">
                              {(q.options || []).map((opt, oIdx) => (
                                <label key={oIdx} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                  <input
                                    type="radio"
                                    name={`qt-${qKey}`}
                                    checked={quickAnswers[qKey] === oIdx}
                                    onChange={() => setQuickAnswers((prev) => ({ ...prev, [qKey]: oIdx }))}
                                  />
                                  <span>{opt}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                      {quickResult && (
                        <div
                          className={`p-3 rounded-lg text-xs font-semibold border ${
                            quickResult.passed
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}
                        >
                          Score: {quickResult.score}% ({quickResult.correctCount}/{quickResult.totalQuestions}) —{' '}
                          {quickResult.passed ? 'Passed!' : 'Requires 80% to pass. Try again.'}
                        </div>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        disabled={quickSubmitting}
                        onClick={async () => {
                          setQuickSubmitting(true);
                          setActionError(null);
                          try {
                            const res = await assessmentApi.submitLessonQuickTest(lesson.id, quickAnswers);
                            if (res.error) throw new Error(res.error.message || 'Quick test failed');
                            setQuickResult(res.data);
                          } catch (err) {
                            setActionError(err.message || 'Failed to submit quick test');
                          } finally {
                            setQuickSubmitting(false);
                          }
                        }}
                        className="text-xs"
                      >
                        {quickSubmitting ? 'Scoring...' : 'Submit Quick Test'}
                      </Button>
                    </div>
                  );
                })()}

                {/* Bottom Navigation */}
                <div className="pt-6 border-t border-border flex items-center justify-between">
                  <div>
                    {prevLesson ? (
                      <Link href={`/student/courses/${course.id}/chapters/${chapter.id}/lessons/${prevLesson.id}`}>
                        <Button variant="outline" size="sm" className="text-xs">
                          <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Previous Lesson
                        </Button>
                      </Link>
                    ) : (
                      <span />
                    )}
                  </div>

                  <div>
                    {nextLesson ? (
                      <Link href={`/student/courses/${course.id}/chapters/${chapter.id}/lessons/${nextLesson.id}`}>
                        <Button variant="primary" size="sm" className="text-xs">
                          Next Lesson <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/student/courses/${course.id}/chapters/${chapter.id}/quiz`}>
                        <Button variant="primary" size="sm" className="text-xs bg-amber-600 hover:bg-amber-700 text-white">
                          <HelpCircle className="w-3.5 h-3.5 mr-1" /> Take Chapter Quiz
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar Drawer */}
          <div className={`lg:col-span-1 lg:block ${mobileDrawerOpen ? 'block' : 'hidden lg:block'}`}>
            <Card className="p-4 space-y-4 bg-white border-border shadow-sm sticky top-24">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Curriculum</h3>
                  <p className="text-sm font-bold text-slate-900">Chapter {chapter.order !== undefined ? chapter.order : 0}</p>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {chapterLessons.length} Lessons
                </Badge>
              </div>

              <div className="space-y-1.5">
                {chapterLessons.map((item, idx) => {
                  const isActive = item.id === lesson?.id;
                  const itemCompleted = completedLessonIds.includes(item.id);
                  return (
                    <Link
                      key={item.id}
                      href={`/student/courses/${course.id}/chapters/${chapter.id}/lessons/${item.id}`}
                      className={`block p-2.5 rounded-lg text-xs transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-primary font-bold border border-blue-200'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-slate-400">Lesson {idx + 1}</span>
                        {itemCompleted && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                      </div>
                      <p className="line-clamp-2 leading-tight">{item.title}</p>
                    </Link>
                  );
                })}

                {chapter.quiz && (
                  <div className="pt-2 border-t border-border mt-3">
                    <Link
                      href={`/student/courses/${course.id}/chapters/${chapter.id}/quiz`}
                      className="flex items-center justify-between p-2.5 rounded-lg text-xs bg-amber-50 text-amber-900 border border-amber-200 font-semibold hover:bg-amber-100 transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 text-amber-600" /> Chapter Quiz
                      </span>
                      <span className="text-[10px] font-bold text-amber-700">
                        +{chapter.quiz.rewardCoins || 20} Coins
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
