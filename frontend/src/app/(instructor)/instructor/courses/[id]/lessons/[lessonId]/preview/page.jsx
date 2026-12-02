'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { coursesApi } from '@/lib/api';
import { ArrowLeft, Clock, Loader2, AlertCircle } from 'lucide-react';

export default function InstructorLessonPreviewPage() {
  const params = useParams();
  const courseId = params?.id || '';
  const lessonId = params?.lessonId || '';

  const [lesson, setLesson] = useState(null);
  const [chapterTitle, setChapterTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLesson = useCallback(async () => {
    if (!courseId || !lessonId) return;
    setLoading(true);
    setError('');
    try {
      const res = await coursesApi.getCourse(courseId, { includeContent: 'true' });
      const chapters = res.data?.chapters || [];
      let found = null;
      for (const ch of chapters) {
        const match = (ch.lessons || []).find((l) => l.id === lessonId);
        if (match) {
          found = match;
          setChapterTitle(`Chapter ${ch.order}: ${ch.title}`);
          break;
        }
      }
      if (!found) throw new Error('Lesson not found');
      setLesson(found);
    } catch (err) {
      setError(err.message || 'Failed to load lesson preview.');
    } finally {
      setLoading(false);
    }
  }, [courseId, lessonId]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  const blocks = Array.isArray(lesson?.content?.blocks) ? lesson.content.blocks : [];

  return (
    <DashboardShell role="INSTRUCTOR" navItems={instructorNav}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href={`/instructor/courses/${courseId}/lessons/${lessonId}/edit`}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Lesson Builder
          </Link>
          <Badge variant="primary">Student Preview Mode</Badge>
        </div>

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : error ? (
          <Card className="p-6 border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </Card>
        ) : lesson && (
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="space-y-1 border-b border-border pb-4">
              <p className="text-xs font-semibold text-primary uppercase tracking-wider">{chapterTitle}</p>
              <h1 className="text-2xl font-bold text-slate-900">{lesson.title}</h1>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> {lesson.duration || 15} mins
              </p>
            </div>

            {blocks.length > 0 ? (
              <div className="space-y-4">
                {blocks.map((block, idx) => {
                  const type = String(block.type || 'TEXT').toUpperCase();
                  if (type === 'CODE') {
                    return (
                      <pre
                        key={block.id || idx}
                        className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto"
                      >
                        <code>{block.content}</code>
                      </pre>
                    );
                  }
                  if (type === 'CALLOUT') {
                    return (
                      <div key={block.id || idx} className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
                        {block.content}
                      </div>
                    );
                  }
                  return (
                    <p key={block.id || idx} className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {block.content}
                    </p>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {lesson.content?.lead || 'No content blocks authored yet.'}
              </p>
            )}
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
