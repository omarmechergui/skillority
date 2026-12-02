'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { coursesApi } from '@/lib/api';
import { ArrowLeft, PlusCircle, Loader2, AlertCircle } from 'lucide-react';

export default function InstructorCreateLessonPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params?.id || '';

  const [chapters, setChapters] = useState([]);
  const [chapterId, setChapterId] = useState('');
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('15');
  const [explanation, setExplanation] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCourse = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const res = await coursesApi.getCourse(courseId);
      const list = res.data?.chapters || [];
      setChapters(list);
      if (list.length > 0) setChapterId(list[0].id);
    } catch (err) {
      setError(err.message || 'Failed to load course chapters.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!chapterId) {
      setError('Please create a chapter first in the Curriculum Builder.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const targetChapter = chapters.find((c) => c.id === chapterId);
      const nextOrder = (targetChapter?.lessons?.length || 0) + 1;
      const blocks = [
        { id: `b-${Date.now()}-1`, type: 'TEXT', content: explanation.trim() },
      ];
      if (codeSnippet.trim()) {
        blocks.push({
          id: `b-${Date.now()}-2`,
          type: 'CODE',
          language: 'javascript',
          content: codeSnippet.trim(),
        });
      }

      const res = await coursesApi.addLesson(chapterId, {
        title: title.trim(),
        order: nextOrder,
        duration: parseInt(duration, 10) || 15,
        content: {
          blocks,
          lead: explanation.trim(),
          codeSnippet: codeSnippet.trim() || undefined,
        },
      });
      if (res.error) throw new Error(res.error.message || 'Failed to create lesson');
      const createdId = res.data?.id;
      if (createdId) {
        router.push(`/instructor/courses/${courseId}/lessons/${createdId}/edit`);
      } else {
        router.push(`/instructor/courses/${courseId}/curriculum`);
      }
    } catch (err) {
      setError(err.message || 'Could not create lesson.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell role="INSTRUCTOR" navItems={instructorNav}>
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href={`/instructor/courses/${courseId}/curriculum`}
          className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Curriculum Builder
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">Create New Lesson</h1>

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : (
          <Card className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Chapter</label>
                <select
                  value={chapterId}
                  onChange={(e) => setChapterId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg"
                >
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Chapter {ch.order}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <Input
                    label="Lesson Title"
                    id="title"
                    required
                    placeholder="e.g., Responsive CSS Grid Layouts"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <Input
                  label="Duration (mins)"
                  id="duration"
                  type="number"
                  min="1"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lesson Explanation</label>
                <textarea
                  rows={5}
                  required
                  placeholder="Write a clear beginner-first explanation..."
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Code Example (optional)</label>
                <textarea
                  rows={4}
                  placeholder="// Optional code example"
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-border rounded-lg"
                />
              </div>
              <Button type="submit" disabled={saving || chapters.length === 0} className="text-xs">
                <PlusCircle className="w-4 h-4 mr-1.5" />
                {saving ? 'Creating...' : 'Create Lesson & Open Builder'}
              </Button>
            </form>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
