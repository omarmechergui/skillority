'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { companyNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { careerApi } from '@/lib/api';
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

export default function CompanyTalentEvaluateRedirectPage() {
  const params = useParams();
  const studentId = params?.id || '';

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMatchingApps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await careerApi.getCompanyApplications();
      const all = Array.isArray(res.data) ? res.data : [];
      setApplications(all.filter((a) => a.studentId === studentId));
    } catch (err) {
      setError(err.message || 'Failed to load candidate applications.');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadMatchingApps();
  }, [loadMatchingApps]);

  return (
    <DashboardShell role="COMPANY" navItems={companyNav}>
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href={`/company/talent/${studentId}`} className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Talent Profile
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">Candidate Evaluation</h1>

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
        ) : applications.length === 0 ? (
          <Card className="p-6 text-xs text-slate-600 space-y-3">
            <p>This candidate has not applied to one of your open opportunities yet. Structured rubric evaluations are attached to active applications.</p>
            <Link href={`/company/talent/${studentId}`}>
              <Button variant="outline" size="sm" className="text-xs">Return to Candidate Profile</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <Card key={app.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">{app.opportunity?.title || 'Application'}</p>
                  <p className="text-xs text-slate-500">Status: {app.status}</p>
                </div>
                <Link href={`/company/applications/${app.id}`}>
                  <Button size="sm" className="text-xs">Open Evaluation Dossier</Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
