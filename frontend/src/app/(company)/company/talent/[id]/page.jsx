'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { companyNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { careerApi } from '@/lib/api';
import { ArrowLeft, Bookmark, Award, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function CompanyTalentProfilePage() {
  const params = useParams();
  const studentId = params?.id || '';

  const [candidate, setCandidate] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState('');
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    if (!studentId) return;
    setLoading(true);
    setError('');
    try {
      const res = await careerApi.getTalentProfile(studentId);
      if (res.error || !res.data) throw new Error(res.error?.message || 'Candidate not found');
      setCandidate(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load candidate profile.');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSaveCandidate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedFeedback('');
    try {
      await careerApi.saveCandidate(studentId, note.trim() || null);
      setSavedFeedback('Candidate saved to your talent shortlist.');
    } catch (err) {
      setError(err.message || 'Could not save candidate.');
    } finally {
      setSaving(false);
    }
  };

  const p = candidate?.profile || {};
  const name = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Candidate';

  return (
    <DashboardShell role="COMPANY" navItems={companyNav}>
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/company/talent" className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Talent Discovery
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
        ) : candidate && (
          <div className="space-y-6">
            <Card className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    {p.major || 'Learner'}{p.university ? ` · ${p.university}` : ''}{p.graduationYear ? ` · Class of ${p.graduationYear}` : ''}
                  </p>
                </div>
                <Badge variant="primary">
                  {candidate._count?.certificates ?? 0} Verified Credential(s)
                </Badge>
              </div>
              {p.bio && <p className="text-sm text-slate-700">{p.bio}</p>}
              {Array.isArray(p.skills) && p.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {p.skills.map((s) => (
                    <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" /> Verified Certificates
              </h2>
              {(!candidate.certificates || candidate.certificates.length === 0) ? (
                <p className="text-xs text-slate-500">No certificates issued yet.</p>
              ) : (
                <div className="space-y-2">
                  {candidate.certificates.map((cert) => (
                    <div key={cert.id} className="p-3 bg-slate-50 rounded-lg border border-border flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">{cert.course?.title}</span>
                      <span className="font-mono text-slate-500">{cert.credentialId}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Save to Shortlist & Private Recruiter Note</h2>
              {savedFeedback && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{savedFeedback}</span>
                </div>
              )}
              <form onSubmit={handleSaveCandidate} className="space-y-3">
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional private team note about this candidate..."
                  className="w-full px-3 py-2 text-xs border border-border rounded-lg"
                />
                <Button type="submit" size="sm" disabled={saving} className="text-xs">
                  <Bookmark className="w-3.5 h-3.5 mr-1.5" /> {saving ? 'Saving...' : 'Save Candidate & Note'}
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
