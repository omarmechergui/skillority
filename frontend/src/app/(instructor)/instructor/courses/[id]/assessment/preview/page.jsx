'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { coursesApi } from '@/lib/api';
import { ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function InstructorAssessmentPreviewPage() {
  const params = useParams();
  const courseId = params?.id || '';

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    setError('');
    try {
      const res = await coursesApi.getCourse(courseId, { includeContent: 'true' });
      if (res.error || !res.data) throw new Error(res.error?.message || 'Course not found');
      setCourse(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load assessment preview.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const assessment = course?.finalAssessment;
  const questions = Array.isArray(assessment?.questions) ? assessment.questions : [];

  return (
    <DashboardShell role="INSTRUCTOR" navItems={instructorNav}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href={`/instructor/courses/${courseId}/assessment/edit`}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Assessment Builder
          </Link>
          <Badge variant="primary">Instructor Preview</Badge>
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
        ) : (
          <div className="space-y-4">
            <Card className="p-6 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-slate-900">{course?.title} — Final Assessment</h1>
                <p className="text-xs text-slate-500 mt-1">
                  {questions.length} question(s) · Passing Score: {Math.max(80, Number(assessment?.passingScore) || 80)}%
                </p>
              </div>
            </Card>

            {questions.length === 0 ? (
              <Card className="p-8 text-center text-xs text-slate-500">
                No questions authored yet. Return to the Assessment Builder to add questions.
              </Card>
            ) : (
              questions.map((q, idx) => (
                <Card key={q.id || idx} className="p-5 space-y-3">
                  <p className="text-sm font-bold text-slate-900">
                    {idx + 1}. {q.question || q.prompt}
                  </p>
                  <div className="space-y-1.5">
                    {(q.options || []).map((opt, optIdx) => {
                      const isCorrect = Number(q.correctOptionIndex) === optIdx;
                      return (
                        <div
                          key={optIdx}
                          className={`px-3 py-2 rounded-lg text-xs border flex items-center justify-between ${
                            isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold' : 'bg-slate-50 border-border text-slate-700'
                          }`}
                        >
                          <span>{opt}</span>
                          {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
