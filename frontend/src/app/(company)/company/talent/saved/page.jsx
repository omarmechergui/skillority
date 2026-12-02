'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { companyNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { careerApi } from '@/lib/api';
import { Bookmark, Trash2, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

export default function SavedCandidatesPage() {
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSaved = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await careerApi.getSavedCandidates();
      setSaved(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load saved candidates.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleRemove = async (studentId) => {
    try {
      await careerApi.unsaveCandidate(studentId);
      setSaved((prev) => prev.filter((item) => item.studentId !== studentId));
    } catch {
      // ignore
    }
  };

  return (
    <DashboardShell role="COMPANY" navItems={companyNav}>
      <div className="max-w-5xl mx-auto space-y-6">
        <Link href="/company/talent" className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Talent Discovery
        </Link>

        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Bookmark className="w-6 h-6 text-primary" />
          Saved Candidates ({saved.length})
        </h1>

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
        ) : saved.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved candidates"
            description="Bookmark candidates in Talent Discovery to build your shortlist."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {saved.map((item) => {
              const p = item.student?.profile || {};
              const name = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Student';
              return (
                <Card key={item.id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="text-sm font-bold text-slate-900">{name}</h2>
                    <p className="text-xs text-slate-500">
                      {p.major || 'Learner'}{p.university ? ` · ${p.university}` : ''}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(p.skills || []).slice(0, 5).map((s) => (
                        <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>
                      ))}
                    </div>
                    {item.note && <p className="text-xs text-slate-600 italic">Note: {item.note}</p>}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <Link href={`/company/talent/${item.studentId}`}>
                      <Button variant="outline" size="sm" className="text-xs">View Profile</Button>
                    </Link>
                    <Button variant="ghost" size="sm" onClick={() => handleRemove(item.studentId)} className="text-xs text-rose-600">
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
