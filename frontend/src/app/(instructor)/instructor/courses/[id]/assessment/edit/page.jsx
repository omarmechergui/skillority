'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { coursesApi } from '@/lib/api';
import { ArrowLeft, Save, Plus, Trash2, Eye, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function AssessmentBuilderPage() {
  const params = useParams();
  const courseId = params?.id || '';

  const [courseTitle, setCourseTitle] = useState('Course Assessment');
  const [passingScore, setPassingScore] = useState(80);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const loadAssessment = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    setError('');
    try {
      const res = await coursesApi.getCourse(courseId, { includeContent: 'true' });
      if (res.error || !res.data) throw new Error(res.error?.message || 'Failed to load course');
      setCourseTitle(res.data.title || 'Course Assessment');
      const fa = res.data.finalAssessment;
      if (fa && Array.isArray(fa.questions)) {
        setPassingScore(Math.max(80, Number(fa.passingScore) || 80));
        setQuestions(
          fa.questions.map((q, idx) => ({
            id: q.id || `q-${idx + 1}`,
            question: q.question || q.prompt || '',
            options: Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['Option A', 'Option B', 'Option C', 'Option D'],
            correctOptionIndex:
              q.correctOptionIndex !== undefined
                ? Number(q.correctOptionIndex)
                : typeof q.correctAnswer === 'number'
                ? q.correctAnswer
                : 0,
            explanation: q.explanation || '',
          }))
        );
      }
    } catch (err) {
      setError(err.message || 'Unable to load final assessment.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadAssessment();
  }, [loadAssessment]);

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        question: '',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctOptionIndex: 0,
        explanation: '',
      },
    ]);
  };

  const updateQuestion = (id, patch) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const updateOption = (qId, optIdx, value) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== qId) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const removeQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleSave = async () => {
    setError('');
    setSaved(false);
    if (questions.length === 0) {
      setError('Add at least one question before saving.');
      return;
    }
    if (questions.some((q) => !q.question.trim())) {
      setError('Every question must have a prompt.');
      return;
    }
    const effectivePassing = Math.max(80, Number(passingScore) || 80);
    setPassingScore(effectivePassing);

    setSaving(true);
    try {
      const payload = {
        finalAssessment: {
          passingScore: effectivePassing,
          passingPercentage: effectivePassing,
          durationMinutes: 45,
          questions: questions.map((q) => ({
            id: q.id,
            question: q.question.trim(),
            options: q.options.map((o) => o.trim()),
            correctOptionIndex: Number(q.correctOptionIndex) || 0,
            correctAnswer: q.options[Number(q.correctOptionIndex) || 0]?.trim(),
            explanation: q.explanation.trim() || undefined,
          })),
        },
      };
      const res = await coursesApi.updateCourse(courseId, payload);
      if (res.error) throw new Error(res.error.message || 'Failed to save assessment');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save assessment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell role="INSTRUCTOR" navItems={instructorNav}>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href={`/instructor/courses/${courseId}/curriculum`}>
              <Button variant="ghost" className="p-2 text-slate-500 hover:text-slate-900">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <Badge variant="primary" className="text-[10px]">Final Assessment (80%+ Rule)</Badge>
              <h1 className="text-2xl font-bold text-slate-900">{courseTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href={`/instructor/courses/${courseId}/assessment/preview`}>
              <Button variant="outline" className="text-xs font-semibold flex items-center gap-1.5">
                <Eye className="w-4 h-4" /> Preview
              </Button>
            </Link>
            <Button onClick={handleSave} disabled={saving} className="text-xs font-semibold flex items-center gap-1.5">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Assessment'}
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {saved && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            Final assessment saved to course in database!
          </div>
        )}

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : (
          <>
            <Card className="p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-xs text-slate-900">Passing Grade Threshold (Minimum 80%)</h3>
                <p className="text-[11px] text-slate-500">Enforced server-side for final credential issuance</p>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="80"
                  max="100"
                  value={passingScore}
                  onChange={(e) => setPassingScore(Math.max(80, Math.min(100, Number(e.target.value) || 80)))}
                  className="w-20 text-center font-bold"
                />
                <span className="text-xs font-bold text-slate-700">%</span>
              </div>
            </Card>

            <div className="space-y-4">
              {questions.map((q, idx) => (
                <Card key={q.id} className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-primary">Question {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.id)}
                      className="text-xs text-rose-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                  <Input
                    label="Question Prompt"
                    value={q.question}
                    placeholder="Enter question..."
                    onChange={(e) => updateQuestion(q.id, { question: e.target.value })}
                  />
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-700">Answer Options (select correct answer)</p>
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={Number(q.correctOptionIndex) === optIdx}
                          onChange={() => updateQuestion(q.id, { correctOptionIndex: optIdx })}
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => updateOption(q.id, optIdx, e.target.value)}
                          className="flex-1 px-3 py-1.5 text-xs border border-border rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                  <Input
                    label="Explanation (shown after submission)"
                    value={q.explanation}
                    placeholder="Optional explanation..."
                    onChange={(e) => updateQuestion(q.id, { explanation: e.target.value })}
                  />
                </Card>
              ))}

              <Button type="button" variant="outline" onClick={addQuestion} className="w-full text-xs">
                <Plus className="w-4 h-4 mr-1.5" /> Add Question
              </Button>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
