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
import { ArrowLeft, Edit3, Users, MapPin, Briefcase, Loader2, AlertCircle } from 'lucide-react';

export default function CompanyOpportunityDetailPage() {
  const params = useParams();
  const oppId = params?.id || '';

  const [opp, setOpp] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!oppId) return;
    setLoading(true);
    setError('');
    try {
      const [oppRes, appsRes] = await Promise.all([
        careerApi.getOpportunity(oppId),
        careerApi.getCompanyApplications({ opportunityId: oppId }),
      ]);
      if (oppRes.error || !oppRes.data) {
        throw new Error(oppRes.error?.message || 'Opportunity not found');
      }
      setOpp(oppRes.data);
      setApplications(Array.isArray(appsRes.data) ? appsRes.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load opportunity details.');
    } finally {
      setLoading(false);
    }
  }, [oppId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <DashboardShell role="COMPANY" navItems={companyNav}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/company/opportunities" className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Back to Opportunities
          </Link>
          {opp && (
            <Link href={`/company/opportunities/${opp.id}/edit`}>
              <Button size="sm" className="text-xs">
                <Edit3 className="w-4 h-4 mr-1.5" /> Edit Opportunity
              </Button>
            </Link>
          )}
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
        ) : opp && (
          <div className="space-y-6">
            <Card className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">{opp.title}</h1>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {opp.type}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {opp.location} ({opp.workplaceType})</span>
                  </div>
                </div>
                <Badge variant={opp.status === 'PUBLISHED' ? 'success' : 'outline'}>
                  {opp.status}
                </Badge>
              </div>
              <p className="text-sm text-slate-700 whitespace-pre-line">{opp.description}</p>
              {Array.isArray(opp.skills) && opp.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {opp.skills.map((s) => (
                    <Badge key={s} variant="outline" className="text-[11px]">{s}</Badge>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> Applicants ({applications.length})
                </h2>
                <Link href="/company/applications" className="text-xs font-semibold text-primary hover:underline">
                  Open Full Inbox
                </Link>
              </div>
              {applications.length === 0 ? (
                <p className="text-xs text-slate-500">No applications received for this opportunity yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {applications.map((app) => {
                    const p = app.student?.profile;
                    const name = p ? `${p.firstName || ''} ${p.lastName || ''}`.trim() : 'Applicant';
                    return (
                      <div key={app.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-slate-900">{name}</p>
                          <p className="text-[11px] text-slate-500">Status: {app.status}</p>
                        </div>
                        <Link href={`/company/applications/${app.id}`}>
                          <Button variant="outline" size="sm" className="text-xs">View Dossier</Button>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
